import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { StreamTheme, useCall } from "@stream-io/video-react-sdk";

import { useTRPC } from "@/trpc/client";

import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
  meetingId: string;
  meetingName: string;
};

export const CallUI = ({ meetingId, meetingName }: Props) => {
  const trpc = useTRPC();
  const call = useCall();
  const [show, setShow] = useState<"lobby" | "call" | "ended">("lobby");
  const [isJoining, setIsJoining] = useState(false);

  const startAgent = useMutation(
    trpc.meetings.startAgent.mutationOptions({
      onError: (error) => {
        console.error("Failed to start meeting agent", error);
      },
    }),
  );

  const handleJoin = async () => {
    if (!call || isJoining) return;

    setIsJoining(true);

    try {
      await call.join();
      setShow("call");
      startAgent.mutate({ meetingId });
    } catch (error) {
      console.error("Failed to join call", error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeave = () => {
    if (!call) return;

    call.endCall();
    setShow("ended");
  };

  return (
    <StreamTheme className="h-full">
      {show === "lobby" && (
        <CallLobby
          onJoin={handleJoin}
          disabled={isJoining || startAgent.isPending}
        />
      )}
      {show === "call" && <CallActive onLeave={handleLeave} meetingName={meetingName} />}
      {show === "ended" && <CallEnded />}
    </StreamTheme>
  )
};
