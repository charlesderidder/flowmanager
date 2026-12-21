'use strict';
const messages={
 nl:{trash:n=>n+' flow(s) naar de prullenbak verplaatst.',deleted:n=>n+' is verwijderd.',health:n=>n+' nieuwe probleem(en) gevonden in je Flows.',backup:()=> 'Een back-upbestemming is mislukt.',backupMissed:()=> 'De geplande back-up kon niet worden voltooid.'},
 en:{trash:n=>n+' flow(s) moved to trash.',deleted:n=>n+' was deleted.',health:n=>n+' new issue(s) found in your Flows.',backup:()=> 'Backup destination failed.',backupMissed:()=> 'The scheduled backup could not be completed.'},
 de:{trash:n=>n+' Flow(s) in den Papierkorb verschoben.',deleted:n=>n+' wurde gelöscht.',health:n=>n+' neue Problem(e) in deinen Flows gefunden.',backup:()=> 'Sicherung an einem Ziel fehlgeschlagen.',backupMissed:()=> 'Die geplante Sicherung konnte nicht abgeschlossen werden.'},
 fr:{trash:n=>n+' Flow(s) déplacé(s) vers la corbeille.',deleted:n=>n+' a été supprimé.',health:n=>n+' nouveau(x) problème(s) détecté(s) dans vos Flows.',backup:()=> 'Échec de la sauvegarde vers une destination.',backupMissed:()=> 'La sauvegarde planifiée n’a pas pu être terminée.'}
};
function notification(lang,key,value){return 'Flow Manager: '+(messages[lang]||messages.en)[key](value);}
module.exports={notification};
