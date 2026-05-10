import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { agents, meetings } from "@/db/schema";
import { generateAvatarUri } from "@/lib/avatar";
import { streamVideo } from "@/lib/stream-video";

type RealtimeClient = Awaited<
  ReturnType<typeof streamVideo.video.connectOpenAi>
>;

type ConnectionResult = {
  status: "connected" | "already-connected";
};

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

const globalForMeetingAgents = globalThis as typeof globalThis & {
  meetingAgentClients?: Map<string, RealtimeClient>;
  meetingAgentPromises?: Map<string, Promise<ConnectionResult>>;
};

const meetingAgentClients =
  globalForMeetingAgents.meetingAgentClients ?? new Map<string, RealtimeClient>();
const meetingAgentPromises =
  globalForMeetingAgents.meetingAgentPromises ??
  new Map<string, Promise<ConnectionResult>>();

globalForMeetingAgents.meetingAgentClients = meetingAgentClients;
globalForMeetingAgents.meetingAgentPromises = meetingAgentPromises;

const waitForSessionCreated = async (
  realtimeClient: RealtimeClient,
  meetingId: string
) => {
  await Promise.race([
    realtimeClient.waitForSessionCreated(),
    sleep(8000).then(() => {
      throw new Error(`Timed out waiting for realtime session: ${meetingId}`);
    }),
  ]);

  if (!realtimeClient.isConnected()) {
    throw new Error(`Realtime session disconnected: ${meetingId}`);
  }
};

const logRealtimeEvents = (realtimeClient: RealtimeClient, meetingId: string) => {
  realtimeClient.on("realtime.event", (event: unknown) => {
    const realtimeEvent = event as { event?: { type?: string; error?: unknown } };
    const eventType = realtimeEvent.event?.type;

    if (
      eventType === "input_audio_buffer.speech_started" ||
      eventType === "input_audio_buffer.speech_stopped" ||
      eventType === "conversation.item.input_audio_transcription.completed" ||
      eventType === "response.created" ||
      eventType === "response.done" ||
      eventType === "error"
    ) {
      console.info(
        `[meeting-agent] realtime ${meetingId}: ${eventType}`,
        realtimeEvent.event?.error ?? ""
      );
    }
  });
};

const connectMeetingAgentInternal = async (
  meetingId: string
): Promise<ConnectionResult> => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const [existingMeeting] = await db
    .select()
    .from(meetings)
    .where(eq(meetings.id, meetingId));

  if (!existingMeeting) {
    throw new Error(`Meeting not found: ${meetingId}`);
  }

  if (existingMeeting.status === "active") {
    console.info(`[meeting-agent] Meeting already active: ${meetingId}`);
    return { status: "already-connected" };
  }

  if (
    existingMeeting.status === "completed" ||
    existingMeeting.status === "cancelled" ||
    existingMeeting.status === "processing"
  ) {
    throw new Error(`Meeting already closed: ${meetingId}`);
  }

  const [lockedMeeting] = await db
    .update(meetings)
    .set({
      status: "active",
      startedAt: existingMeeting.startedAt ?? new Date(),
    })
    .where(and(eq(meetings.id, meetingId), eq(meetings.status, "upcoming")))
    .returning();

  if (!lockedMeeting) {
    console.info(`[meeting-agent] Agent start already locked: ${meetingId}`);
    return { status: "already-connected" };
  }

  const [existingAgent] = await db
    .select()
    .from(agents)
    .where(eq(agents.id, lockedMeeting.agentId));

  if (!existingAgent) {
    throw new Error(`Agent not found for meeting: ${meetingId}`);
  }

  const avatarUrl = generateAvatarUri({
    seed: existingAgent.name,
    variant: "botttsNeutral",
  });

  await streamVideo.upsertUsers([
    {
      id: existingAgent.id,
      name: existingAgent.name,
      role: "admin",
      image: avatarUrl,
    },
  ]);

  const call = streamVideo.video.call("default", meetingId);
  const realtimeClient = await streamVideo.video.connectOpenAi({
    call,
    openAiApiKey: process.env.OPENAI_API_KEY,
    agentUserId: existingAgent.id,
    model: "gpt-4o-realtime-preview",
    validityInSeconds: 3600,
  });

  await waitForSessionCreated(realtimeClient, meetingId);

  meetingAgentClients.set(meetingId, realtimeClient);
  logRealtimeEvents(realtimeClient, meetingId);

  realtimeClient.updateSession({
    modalities: ["audio", "text"],
    instructions: existingAgent.instructions,
    voice: "alloy",
    input_audio_transcription: {
      model: "whisper-1",
    },
    turn_detection: {
      type: "server_vad",
      threshold: 0.5,
      prefix_padding_ms: 300,
      silence_duration_ms: 700,
    },
  });

  console.info(`[meeting-agent] Connected agent to meeting ${meetingId}`);

  return { status: "connected" };
};

export const connectMeetingAgent = async (
  meetingId: string
): Promise<ConnectionResult> => {
  const existingClient = meetingAgentClients.get(meetingId);

  if (existingClient?.isConnected()) {
    return { status: "already-connected" };
  }

  if (existingClient) {
    meetingAgentClients.delete(meetingId);
  }

  const existingPromise = meetingAgentPromises.get(meetingId);

  if (existingPromise) {
    return existingPromise;
  }

  const promise = connectMeetingAgentInternal(meetingId)
    .catch((error) => {
      meetingAgentClients.delete(meetingId);
      console.error(`[meeting-agent] Failed to connect ${meetingId}`, error);
      throw error;
    })
    .finally(() => {
      meetingAgentPromises.delete(meetingId);
    });

  meetingAgentPromises.set(meetingId, promise);

  return promise;
};

export const disconnectMeetingAgent = (meetingId: string) => {
  const existingClient = meetingAgentClients.get(meetingId);

  if (!existingClient) {
    return;
  }

  try {
    existingClient.disconnect();
  } catch (error) {
    console.error(`[meeting-agent] Failed to disconnect ${meetingId}`, error);
  } finally {
    meetingAgentClients.delete(meetingId);
    meetingAgentPromises.delete(meetingId);
  }
};
