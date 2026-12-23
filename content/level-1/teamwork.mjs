import {teamworkFixture,teamworkSources,t} from './teamwork-data.mjs';
import {teamworkLessons} from './teamwork-lessons.mjs';
import {teamworkTasks} from './teamwork-tasks.mjs';
import {teamworkCheckpoint} from './teamwork-checkpoint.mjs';

export const teamwork={
 id:'teamwork',levelId:'level-1',
 title:t('Командная разработка и Git Flow | Командамен жұмыс және Git Flow | Teamwork and Git Flow'),
 goal:t('Научишься передавать работу так, чтобы другой разработчик мог проверить её без твоих подсказок. Будешь по очереди автором изменения, ревьюером и сопровождающим проекта. Учебный репозиторий вымышленный. Ничего не отправляется в GitHub. | Басқа әзірлеуші жұмысыңды сенің көмегіңсіз тексере алатындай етіп тапсыруды үйренесің. Өзгеріс авторы, тексеруші және жобаға жауапты маман рөлдерін кезекпен атқарасың. Жаттығудағы репозиторий ойдан шығарылған. GitHub-қа ештеңе жіберілмейді. | Hand off a change so another developer can verify it without your help. Take turns as author, reviewer and maintainer. This is a fictional repository. Nothing is sent to GitHub.'),
 practiceNotice:t('Семь ситуаций из жизни команды: от первого PR до срочного исправления выпуска. Здесь проверяется выбор действий, а черновики остаются для самопроверки. | Команданың жеті жұмыс жағдайы: алғашқы PR-дан шығарылымды шұғыл түзетуге дейін. Әрекет таңдауы тексеріледі, ал нобайды өзің тексересің. | Seven team situations, from a first PR to an urgent release fix. The site checks decisions; compare written drafts yourself.'),
 fixture:teamworkFixture,lessons:teamworkLessons,tasks:teamworkTasks,
 checkpoint:teamworkCheckpoint,sources:teamworkSources,
};
