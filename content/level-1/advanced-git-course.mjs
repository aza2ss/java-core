import {advancedGit,reviewAdvancedGitChoice} from './advanced-git.mjs';
import {advancedGitSimulations} from './advanced-git-simulator.mjs';

const labs=new Map(advancedGitSimulations.map(lab=>[lab.taskId,lab]));
const checkpoint=advancedGit.checkpoint.map(q=>{
 const options=q.choices.map(choice=>choice.text);
 const answer=q.choices.findIndex(choice=>reviewAdvancedGitChoice(q.id,choice.id,'en')?.correct);
 if(answer<0)throw new Error('Invalid authored Git checkpoint: '+q.id);
 const correct=q.choices[answer].id;
 const why=Object.fromEntries(['ru','kk','en'].map(lang=>[lang,reviewAdvancedGitChoice(q.id,correct,lang).why]));
 return {id:q.id,prompt:q.prompt,code:q.diagram,choices:q.choices,options,answer,why};
});

// The existing Level 1 shell owns progress/navigation. This adapter keeps Git
// content and action history out of the SQL editor and runner.
export const advancedGitCourse={
 ...advancedGit,practiceMode:'simulation-self-check',checkpoint,
 lessons:advancedGit.lessons.map(l=>({...l,goal:l.example?.description})),
 tasks:advancedGit.tasks.map(t=>{
  const lab=labs.get(t.id);
  return {...t,kind:lab?'git-simulation':'git-self-check',optional:lab?.scope!=='goal',
   stage:({guided:'A',debug:'B',compare:'B',recovery:'B',selective:'C',independent:'capstone'})[t.level],
   diagram:t.model,lab};
 }),
};
