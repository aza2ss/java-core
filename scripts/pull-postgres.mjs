// Explicit setup only. Runtime uses --pull=never and never downloads an image.
import {spawn} from 'node:child_process';
import {POSTGRES_IMAGE} from '../server/sql/runner.mjs';
const child=spawn('docker',['pull',POSTGRES_IMAGE],{stdio:'inherit',windowsHide:true});
child.on('error',()=>{console.error('Docker is not available. Start Docker Desktop and try again.');process.exitCode=1;});
child.on('close',status=>{process.exitCode=status??1;});
