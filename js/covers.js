// 과목 표지(444×600). 화면에서 크게 쓰므로 파일로 둔다
const COVER=Object.fromEntries(Object.entries({'독서와|작문':'kor','영어':'eng','미적분':'math','기하':'gm','정치':'pol','경제':'eco','동아시아|역사기행':'ea','현대사회와|윤리':'eth','한국지리|탐구':'geo','세포와|물질대사':'cell','물질과|에너지':'chem','역학과|에너지':'mech','행성우주|과학':'space','중국어|회화':'zh','일본어|회화':'jp','한능검':'hng'}).map(([n,k])=>[n,`img/cv/${k}.jpg`]));
