'use strict';
const messages={
 nl:{trash:n=>n+' flow(s) naar de prullenbak verplaatst.',deleted:n=>n+' is verwijderd.',health:n=>n+' flow(s) hebben mogelijk problemen met afhankelijkheden.',backup:()=> 'Een back-upbestemming is mislukt.'},
 en:{trash:n=>n+' flow(s) moved to trash.',deleted:n=>n+' was deleted.',health:n=>n+' flow(s) have potential dependency problems.',backup:()=> 'Backup destination failed.'},
 de:{trash:n=>n+' Flow(s) in den Papierkorb verschoben.',deleted:n=>n+' wurde gelöscht.',health:n=>n+' Flow(s) haben möglicherweise Abhängigkeitsprobleme.',backup:()=> 'Sicherung an einem Ziel fehlgeschlagen.'},
 fr:{trash:n=>n+' Flow(s) déplacé(s) vers la corbeille.',deleted:n=>n+' a été supprimé.',health:n=>n+' Flow(s) présentent des problèmes potentiels de dépendances.',backup:()=> 'Échec de la sauvegarde vers une destination.'}
};
function notification(lang,key,value){return 'Flow Manager: '+(messages[lang]||messages.en)[key](value);}
module.exports={notification};
