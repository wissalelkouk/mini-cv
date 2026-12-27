import { OpenFeature } from "@openfeature/server-sdk";
import { FlagdProvider } from "@openfeature/flagd-provider";

// Sans FLAGS_FILE (tests, staging, production), les flags gardent leur valeur par défaut.
if (process.env.FLAGS_FILE) {
  OpenFeature.setProvider(
    new FlagdProvider({ resolverType: "in-process", offlineFlagSourcePath: process.env.FLAGS_FILE }),
  );
}
export const flags = OpenFeature.getClient();
