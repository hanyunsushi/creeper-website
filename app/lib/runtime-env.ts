type RuntimeEnvironment = Record<string, string | undefined>;

let configuredEnvironment: RuntimeEnvironment | undefined;

export const configureWebsiteRuntimeEnvironment = (environment: RuntimeEnvironment) => {
  configuredEnvironment = environment;
};

export const getWebsiteRuntimeValue = (name: string) =>
  configuredEnvironment?.[name] ?? process.env[name];
