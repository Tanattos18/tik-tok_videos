/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Texturas da base (akylla/base/texturas) entram por import: o .hdr do céu vira arquivo do bundle (jpg/png o Remotion já trata)
Config.overrideBundlerConfig((c) => ({ ...c, module: { ...c.module, rules: [...(c.module?.rules ?? []), { test: /\.hdr$/, type: "asset/resource" }] } }));
