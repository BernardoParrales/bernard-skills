import {Config} from '@remotion/cli/config';
// @ts-expect-error: módulo JS sin tipos, compartido con los scripts de npm.
import {conAliasDeGuion} from './scripts/guion-activo.mjs';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.overrideWebpackConfig(conAliasDeGuion);
