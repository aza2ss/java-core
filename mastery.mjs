export const FINAL_REVISION = 'level0-topic-bank-v2';
export const minimumFirstAnswers = total => Math.ceil(total * 0.75);
export function passesFinalTheory(attempt) {
  const ids = attempt?.initial;
  if (!attempt?.done || !Array.isArray(ids) || !ids.length) return false;
  return Number.isInteger(attempt.first) && attempt.first >= minimumFirstAnswers(ids.length) &&
    ids.every(id => attempt.answers?.[id] === true);
}
export function creditForTask(state, task, moduleId) {
  if (task.contract && state.contractPassed?.[task.id] !== (task.contractRevision ?? true)) return false;
  if (task.assessment) return state.examTasks?.[task.id] === true;
  return task.id === 'library' ? state.projectPassed === true :
    state.progress?.[moduleId]?.passedTasks?.includes(task.id) === true ||
    state.optionalPassed?.includes(task.id) === true;
}
export function passesFinalLevel(state, examIds) {
  return state.allModulesPassed === true && state.currentTheoryPassed === true &&
    state.projectPassed === true && examIds.every(id => state.examTasks?.[id] === true);
}
