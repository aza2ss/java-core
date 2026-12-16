// Publication metadata only. Do not put learner progress or unlock rules here.
const localized=(ru,kk,en)=>Object.freeze({ru,kk,en});
const level=(order,status,title,description)=>Object.freeze({id:'level-'+order,order,status,title,description});
export const levelRegistry=Object.freeze([
  level(0,'available',localized('Основы Java','Java негіздері','Java Foundation'),
    localized('Java Core, ООП, коллекции, исключения и Git','Java Core, ОББ, коллекциялар, ерекше жағдайлар және Git','Java Core, OOP, collections, exceptions, and Git')),
  level(1,'planned',localized('Базы данных и командная работа','Дерекқор және командалық жұмыс','Databases and teamwork'),
    localized('SQL, PostgreSQL, проектирование базы и работа с Git','SQL, PostgreSQL, дерекқорды жобалау және Git','SQL, PostgreSQL, database design, and Git')),
  level(2,'planned',localized('Первый backend на Spring','Spring арқылы алғашқы backend','Your first Spring backend'),
    localized('Spring Boot, REST API и Hibernate/JPA','Spring Boot, REST API және Hibernate/JPA','Spring Boot, REST APIs, and Hibernate/JPA')),
  level(3,'planned',localized('Продвинутый backend','Күрделі backend','Advanced backend'),
    localized('Безопасность, Docker, Redis, очереди и микросервисы','Қауіпсіздік, Docker, Redis, кезектер және микросервистер','Security, Docker, Redis, messaging, and microservices')),
  level(4,'planned',localized('Подготовка к собеседованию','Сұхбатқа дайындық','Interview preparation'),
    localized('Практика собеседований, резюме и портфолио','Сұхбат жаттығулары, түйіндеме және портфолио','Interview practice, résumé, and portfolio'))
]);
export const getLevel=id=>levelRegistry.find(l=>l.id===id);
export const availableLevel=()=>levelRegistry.find(l=>l.status==='available');
