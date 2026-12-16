export const retryQuestions=(questions,answers)=>questions.filter(q=>answers[q.id]===false);
export const completeModule=(p,required)=>p?.quizPassed===true&&required.every(id=>p?.passedTasks?.includes(id));
export const finishLevel=(p,ids)=>p.finalQuiz===true&&p.projectPassed===true&&ids.every(id=>p.modules?.[id]===true);
const normalized=s=>String(s).replace(/\r\n/g,'\n').replace(/\n$/,'');
export const compareOutput=(actual,expected)=>normalized(actual)===normalized(expected);
