// Historical read marks remain reading evidence only. No timer or navigation
// event equates a visited page with a demonstrated skill.
export function lessonEvidence({opened,read,checked,independent}={}){
 if(checked&&independent)return 'mastered';
 if(checked)return 'practised';
 if(read)return 'read';
 return opened?'in-progress':'new';
}
