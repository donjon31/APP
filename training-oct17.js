/* User-supplied plan, 17 October 2026. No claims of guaranteed performance. */
const OCT17_PROGRAM_VERSION='2026-10-17';
function planExercise(name,reps,rest,note='',unit='reps',group='',sets=3){return [name,sets,reps,'','',rest,note,unit,group].join('|');}
const gripRound0=()=>[
 planExercise('Dead Hang','maks',0,'Til failure efter planen. Registrér den faktiske tid.','sek','Greb · 3 runder'),
 planExercise('Pinch Grips · 2 × 5 kg','maks',0,'Fortsæt direkte fra Dead Hang. Til failure efter planen.','sek','Greb · 3 runder'),
 planExercise('DB Wrist Curls',15,60,'Sidste øvelse i runden. Pause 60 sek efter hele runden.','reps','Greb · 3 runder')
];
const OCT17_STRENGTH_PLANS={
 0:[
 ['Upper A',[
 planExercise('Flat DB Chest Press',8,120,'Kontrolleret pres og skulderstabilitet.'),
 planExercise('Flyes i maskine / Pec Deck','10–12',60,'Til failure efter den indsendte plan.'),
 planExercise('Pull-ups','maks',90,'Fat Gripz eller håndklæde på træk. Registrér faktiske reps.'),
 planExercise('Maskin-Rows · Fat Gripz',8,90,'Træk eksplosivt.'),
 planExercise('Medicinbold Chest Pass',6,60,'Eksplosiv skubbebevægelse.'),
 planExercise('Medicinbold Side Slams',6,60,'Eksplosive kast.'),
 planExercise('Hammer Curls · Fat Gripz',10,60),
 planExercise('Triceps Overhead Extension',10,60,'Erstatter Close Grip Bench / Pushdowns efter dit ønske.'),...gripRound0()]],
 ['Lower A',[
 planExercise('Trap Bar Deadlift',6,150,'Hold i toppen i 20 sek på sidste rep af sæt 2 og 3.'),
 planExercise('DB Squat Jumps',5,90,'Lette håndvægte. Maksimal hoppehøjde.'),
 planExercise('Bulgarian Split Squat / Leg Press',8,90,'Vælg én variant. Pres eksplosivt.'),
 planExercise('DB Romanian Deadlift',10,90,'Hold fast gennem hele sættet.'),
 planExercise('Calf Raises',12,60),
 planExercise('Farmers Walk','45–60',90,'Tunge håndvægte. Registrér den faktiske tid.','sek')]],
 ['Upper B',[
 planExercise('Iso Incline Chest Press maskine',8,120),
 planExercise('Flyes i maskine / Pec Deck','10–12',60,'Til failure efter den indsendte plan.'),
 planExercise('Lat Pulldowns · Fat Gripz',8,90),
 planExercise('DB Rows · Fat Gripz',8,90,'Træk eksplosivt mod hoften.'),
 planExercise('Medicinbold Over Head Throw',6,60),
 planExercise('Hammer Curls · Fat Gripz',10,60),
 planExercise('Triceps Overhead Extension',10,60),...gripRound0()]],
 ['Lower B',[
 planExercise('Barbell Back Squat / Front Squat',6,150,'Vælg én variant. Dybde og eksplosivt tryk.'),
 planExercise('Squat Jumps',5,90,'Lette vægte eller kropsvægt. Maksimal højde.'),
 planExercise('DB Staggered RDL',10,90,'Støttegreb.'),
 planExercise('Farmers Walk','vælg tid',90,'Planen angiver maksimal vægt, men ikke tid eller distance. Aftal varigheden, og log faktiske sekunder.','sek')]]
 ],
 1:[
 ['Upper',[
 planExercise('Flat DB Chest Press',8,120),planExercise('Flyes i maskine / Pec Deck',10,60),
 planExercise('Håndklæde-Pull-ups','maks',90,'Registrér faktiske reps.'),
 planExercise('DB / Maskin-Rows · Fat Gripz',8,90),
 planExercise('Medicinbold Chest Pass / Over Head Mix',6,60),
 planExercise('Hammer Curls',10,60,'Standardgreb.'),
 planExercise('Triceps Overhead Extension',10,60,'Erstatter Close Grip Bench Press efter dit ønske.'),
 planExercise('Dead Hang',35,0,'Statisk hold; fortsæt direkte til wrist curls.','sek','Greb · 3 runder'),
 planExercise('DB Wrist Curls',15,60,'Pause efter hele runden.','reps','Greb · 3 runder')]],
 ['Lower',[
 planExercise('Trap Bar Deadlift',6,150,'Hold i toppen i 15 sek på sidste rep af sidste sæt.'),
 planExercise('Squat Jumps',5,90,'Kun kropsvægt. Hurtigt afsæt.'),
 planExercise('Leg Press',8,90,'Eksplosivt pres.'),
 planExercise('DB Staggered RDL',10,90,'Standardgreb.')]],
 ['Full Body Light',[
 planExercise('Ankle Jumps / Trap Bar Jumps',5,90,'Vælg én variant. Elastiske hop.'),
 planExercise('Iso Incline Chest Press maskine',6,90,'Lettere vægt, hurtig koncentrisk fase. Sænk kontrolleret.'),
 planExercise('Elbow Out Row / Face Pulls',8,60),
 planExercise('DB Romanian Deadlift',10,60,'Kontrolleret stræk.'),
 planExercise('Pinch Grips · 2 × 5 kg',25,60,'Efter træning.','sek')]]
 ],
 2:[
 ['Upper · Full Body A',[
 planExercise('Squat Jumps',5,90,'Kun kropsvægt.'),planExercise('Full Squat',6,120,'Moderat vægt og kontrolleret bane.'),
 planExercise('Flat DB Press',8,120,'Pres eksplosivt.'),
 planExercise('Flyes i maskine / Pec Deck',10,60,'Stop 2 reps før failure.','reps','',2),
 planExercise('Pull-ups','kontrollerede',90,'Intet repmål angivet. Registrér faktiske kontrollerede reps; ingen failure.'),
 planExercise('DB Row',8,90,'Standardgreb. Slip vægtene i pauserne.'),
 planExercise('Triceps Overhead Extension',10,60,'Erstatter Close Grip Bench efter dit ønske. Ingen failure.','reps','',2)]],
 ['Lower · Full Body B',[
 planExercise('Trap Bar Jumps',5,90,'Lette vægte.'),
 planExercise('Trap Bar Deadlift',6,120,'Eksplosivt løft. Sæt ned straks; intet hold.'),
 planExercise('Iso Incline Chest Press maskine',8,90),
 planExercise('Flyes i maskine / Pec Deck',10,60,'Ingen failure.','reps','',2),
 planExercise('Elbow Out Row',8,60),
 planExercise('DB Romanian Deadlift',10,60,'Standardgreb. Hvil hænderne i pauserne.')]]
 ]
};
const OCT17_WEEK_NOTES={0:'0 kampe · 4 pas · ca. 85 min pr. pas ifølge planen. Fat Gripz/håndklæde på træk. Grebssupersæt udføres i 3 runder.',1:'1 kamp · 3 pas · ca. 70 min ifølge planen. Upper og Lower tidligt i ugen. Full Body Light op til kampen: kontrolleret sænkning og eksplosivt pres/træk.',2:'2+ kampe · 2 pas · ca. 50 min ifølge planen. Ingen Fat Gripz, medicinbold eller failure. Fokus på friskhed og kontrolleret teknik.'};
