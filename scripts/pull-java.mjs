import {execFileSync} from 'node:child_process';
import {image} from '../runner.mjs';

execFileSync('docker',['pull',image],{stdio:'inherit'});
