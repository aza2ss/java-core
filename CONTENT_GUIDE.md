# Как устроено учебное содержимое

Java Core Foundation публикует только **Level 0**. Уровни `level-1`…`level-4` уже имеют стабильные идентификаторы в роадмапе и пока не содержат уроков, задач или проверок. Этот слой не добавляет разделы, не меняет сохранения и не включает новый уровень.

## Где хранится содержимое

| Что | Где редактировать |
|---|---|
| Номер, название и статус публикации уровня | [src/app/registry.mjs](src/app/registry.mjs) |
| Порядок 14 основных модулей, их темы, исходные ID задач и Git-упражнений | [content/level-0/curriculum.mjs](content/level-0/curriculum.mjs) |
| Уроки, разборы, самопроверка и справочные углубления | [content/level-0/](content/level-0/) |
| Основные Java-задачи и их существующие ID | [course-runtime.mjs](course-runtime.mjs) объединяет исходные учебные данные |
| Факультативные лабораторные | [content/level-0/targeted-practice.mjs](content/level-0/targeted-practice.mjs) |
| Независимые вопросы модуля и итогового экзамена | [module-assessment.mjs](content/level-0/module-assessment.mjs), [exam-bank.mjs](content/level-0/exam-bank.mjs) |
| Этапы Banking App и связи с уроками | [banking-project.mjs](content/level-0/banking-project.mjs), [foundations-plus.mjs](content/level-0/foundations-plus.mjs) |
| Необязательная углублённая ветка | [content/extension/lessons.mjs](content/extension/lessons.mjs) |

[src/content/registry.mjs](src/content/registry.mjs) собирает эти источники в нормализованный реестр по связям, не хранит второй комплект учебных материалов и не открывает скрытые тестовые данные. Счётчик основного маршрута читает `modules[].taskIds` и `activityIds`, а не весь каталог задач. В каталоге также находятся экзамен, Git-задания прежней версии с самостоятельным подтверждением, дополнительные лабораторные и углубление; у проекта Banking отдельный каталог.

## Контракт реестра

- **Уровень:** `id`, порядковый номер `order`, `title`, `description`, `status`, в каталоге также `revision` и `moduleIds`. Значения статуса: `available` (доступен ученику в приложении), `development` (в работе), `planned` (в плане), `archived` (снят с публикации). Это состояние публикации, а не освоение курса. `availableLevel()` возвращает первый доступный уровень по порядку; сейчас доступен весь Level 0 и девять пилотных модулей Level 1. Остальные модули не представлены пустыми записями.
- **Модуль, урок, задача, вопрос и этап проекта:** стабильные `id`, `levelId`, `moduleId`, `revision`, `order`, `scope`. Ревизия адаптера сейчас `1`; версия итогового банка (`FINAL_REVISION`) и версия проверяемого контракта задачи (`grading.revision`) сохраняются отдельно от ключей. Итоговые задачи и банки уровня получают `moduleId: null`: они не принадлежат одному модулю.
- **Локализация:** учебный текст — `{ru, kk, en}` с тремя непустыми строками. Команды, код, фиксированный ввод, вывод и оригинальные имена источников не переводятся автоматически. Проверка обнаруживает отсутствие строк, но не заменяет редакторскую проверку смысла и качества перевода.
- **Модуль:** `lessonIds`, `taskIds`, `targetedTaskIds`, `activityIds`, `activityQuestionIds`, `questionIds`, `sourceIds`, `projectIds`. `activityIds` — прежние ключи тренировки; параллельный `activityQuestionIds` указывает на нормализованные записи вопросов. Для урока `goal`, `theory`, `examples`, `mistakes` и ссылки на задачи/вопросы не смешиваются с доказательствами прогресса.
- **Связи:** `prerequisiteIds` и `referenceIds` имеют формат `тип:ID`, например `lesson:tokens`, `project:bank-1`. Предпосылки следуют учебному порядку и не являются блокировкой навигации или подтверждением зачёта. У Banking дополнительно указаны реально связанные уроки текущего или предыдущего модуля. У `referenceIds` могут быть двусторонние ссылки: например, между уроком и дополнительным разбором. Только граф предпосылок обязан быть ацикличным.
- **Старые маршруты:** `legacyRoutes` хранит точный существующий hash-путь без `#`, ссылку на представление и связанные новые ID. `lesson/start/2` остаётся старым чтением и связан с `lesson:tokens`; это не принудительный редирект. `#flow` и `#quiz/flow` остаются обзором и тестом прежней программы для нескольких новых модулей. Задачи сохраняют `task/<id>`. Данные сохранений не мигрируют через реестр.

### Где исходных данных пока нет

- Не у каждой задачи есть отдельный заголовок: если источник его не содержит, `title` равен `null`. Не каждый урок содержит отдельный блок ошибок; адаптер переносит структурированный блок старого урока, когда он есть, с пометкой `scope: 'legacy'`. `[]` означает отсутствие отдельного блока, а не отсутствие возможных ошибок.
- В модуле указаны уже опубликованные **названия** источников, без подставленных наугад URL. Поэтому `sources` различает `kind: 'label'` и `kind: 'url'`. Точные URL берутся из существующих библиографий прежних уроков и углубления. Если урок ссылается на источники модуля, он получает `sourceScope: 'module'`, а не искусственно назначенный первоисточник. Более широкий список чтения: [карта источников](docs/sources.md).
- Разные прежние механизмы могут использовать один исходный ключ. Например, `read-line` встречается и в сохранённой самопроверке урока, и в прежнем тесте. В каталоге вопросы урока получают `lesson-predict-…` или `lesson-check-…`; `storageId` хранит фактический старый ключ, а `storageScope` указывает, к какой группе сохранений он относится. Ключи состояния и маршруты не переименовываются.

## Как добавить модуль

1. Добавь данные в курс-владелец, а не в сгенерированную проекцию. Для Level 0 задай новый неизменяемый slug (нижний регистр и дефисы) и место в порядке. Прежде чем добавлять материалы другого уровня, подготовь его собственный источник и подключи его в адаптере при отдельном утверждённом релизе; не подставляй Level 0 как заполнитель.
2. Задай набор уроков с постоянными ID, целью, точной теорией, реальным примером и языком примера (`java`, `shell` или `sql`). Проверяй ввод и вывод в соответствующей среде: Java 21 или PostgreSQL 18. Указывай наблюдаемую типичную ошибку только там, где её можно объяснить корректно; не добавляй фиктивное поле ради заполнения.
3. Добавь существующие или новые ID практики и независимых вопросов в соответствующий исходный набор. Проверка задачи должна быть готова до её публикации; скрытые проверочные данные остаются на серверной стороне. Опубликуй ссылку на источник только после сверки. Укажи реальные предпосылки так, чтобы они предшествовали уроку; не используй ссылки «см. также» вместо обязательной предпосылки.
4. Проверь привязки старых маршрутов и результатов. Не меняй существующий ID при переименовании заголовка. Если последовательная версия материала несовместима с предыдущей оценкой, повышай соответствующую ревизию по отдельным правилам проверок, а не заменяй произвольно ключ прогресса.
5. Запусти `node --test test/content-registry.test.mjs` и `npm test`. Для новых примеров курса дополнительно запусти `node scripts/check-lesson-programs.mjs <module-id>` в настроенной среде Docker Java 21. Для пилота SQL проверь `node --test test/database-intro-content.test.mjs test/postgresql-intro-content.test.mjs test/sql-pilot-ui.test.mjs test/postgresql-module-ui.test.mjs test/postgresql-types-content.test.mjs test/postgresql-types-ui.test.mjs test/select-content.test.mjs test/postgresql-select-ui.test.mjs test/filter-content.test.mjs test/postgresql-filter-ui.test.mjs test/postgresql-sorting-content.test.mjs test/postgresql-sorting-ui.test.mjs test/postgresql-functions-content.test.mjs test/postgresql-relationships.test.mjs test/postgresql-joins-content.test.mjs test/course-overview-ui.test.mjs`, а с PostgreSQL 18 — `CHECK_POSTGRES_SQL=1 node --test test/sql-api.test.mjs test/postgresql-workshop.integration.test.mjs test/postgresql-types-workshop.integration.test.mjs test/sql-select-module.test.mjs test/sql-filter-module.test.mjs test/sql-sorting-module.test.mjs test/postgresql-sorting-examples.integration.test.mjs test/sql-functions-module.test.mjs test/postgresql-functions-content.test.mjs test/sql-joins-module.test.mjs test/postgresql-joins-content.test.mjs` (PowerShell: `$env:CHECK_POSTGRES_SQL='1'`). Проверь навигацию и переключение языков перед публикацией.
