// Inspect the bytes written by the browser integration tests, not the store facade.
export function readLevel0Record(raw){
 const envelope=JSON.parse(raw);
 if(envelope.version!==2)throw new Error('Expected a persisted level portfolio');
 return {...envelope.levels['level-0'],...envelope.preferences};
}
