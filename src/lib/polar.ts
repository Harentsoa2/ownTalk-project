import { Polar } from "@polar-sh/sdk";

export const polarServer = "sandbox" as const;
export const polarServerUrl =
  polarServer === "sandbox"
    ? "https://sandbox-api.polar.sh"
    : "https://api.polar.sh";

export const polarClient = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN,
  server: polarServer,
});
