/* =====================================================================
   BONECO POR PEÇAS — arte pintada separada em peças + esqueleto animado.
   Cada peça: img, A = ponto da junta (pivô), B = ponta do osso (para orientar), s = escala.
   Coordenadas do corpo: pés em (0,0), olhando para a direita, unidades = px da folha.
   ===================================================================== */
const BONECO_DEF = {
  e_patm: {"pasta": "img/boneco/e_patm/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -437], "tronco": {"A": [121, 228]}, "pescoco": [133, 14], "ombroF": [189, 76], "ombroT": [60, 70], "cabeca": {"A": [261, 292], "s": 1}, "cabeloTras": {"A": [134, 54], "onde": [139, 104], "s": 1}, "braco": {"A": [44, 35], "B": [44, 152]}, "antebraco": {"A": [47, 53], "B": [148, 58], "furo": [148, 58], "furoR": 0}, "bracoE": {"img": "braco", "A": [44, 35], "B": [44, 152]}, "antebracoE": {"img": "antebraco", "A": [47, 53], "B": [148, 58], "furo": [148, 58], "furoR": 0}, "coxa": {"A": [54, 10], "B": [54, 177]}, "canela": {"A": [58, 10], "B": [58, 277]}, "saia": {"A": [132, 18], "s": 1}, "capa": {"A": [155, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [70, 46], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [68, 48], "s": 0.85}, "armas": {"arco": {"img": "arco", "G": [127, 231], "T": [127, 0], "s": 0.95, "flip": false, "corda": [87, 218]}}, "flecha": {"img": "flecha", "nock": [140, 16], "tip": [16, 268]}},
  e_tecm: {"pasta": "img/boneco/e_tecm/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -415], "tronco": {"A": [116, 228]}, "pescoco": [128, 14], "ombroF": [181, 76], "ombroT": [58, 70], "cabeca": {"A": [233, 281], "s": 1}, "cabeloTras": {"A": [128, 52], "onde": [131, 100], "s": 1}, "braco": {"A": [42, 34], "B": [42, 148]}, "antebraco": {"A": [45, 51], "B": [156, 56], "furo": [156, 56], "furoR": 0}, "bracoE": {"img": "braco", "A": [42, 34], "B": [42, 148]}, "antebracoE": {"img": "antebraco", "A": [45, 51], "B": [156, 56], "furo": [156, 56], "furoR": 0}, "coxa": {"A": [52, 10], "B": [52, 166]}, "canela": {"A": [54, 10], "B": [54, 264]}, "saia": {"A": [132, 18], "s": 1}, "capa": {"A": [175, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [76, 49], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [66, 50], "s": 0.85}, "armas": {"cajado": {"img": "cajado", "G": [48, 311], "T": [279, 16], "s": 1.0, "orbe": [279, 16]}}},
  e_lamm: {"pasta": "img/boneco/e_lamm/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -420], "tronco": {"A": [117, 228]}, "pescoco": [129, 14], "ombroF": [183, 76], "ombroT": [58, 70], "cabeca": {"A": [250, 287], "s": 1}, "cabeloTras": {"A": [128, 54], "onde": [136, 102], "s": 1}, "braco": {"A": [44, 36], "B": [44, 154]}, "antebraco": {"A": [53, 59], "B": [144, 66], "furo": [144, 66], "furoR": 0}, "bracoE": {"img": "braco", "A": [44, 36], "B": [44, 154]}, "antebracoE": {"img": "antebraco", "A": [53, 59], "B": [144, 66], "furo": [144, 66], "furoR": 0}, "coxa": {"A": [52, 10], "B": [52, 169]}, "canela": {"A": [57, 10], "B": [57, 266]}, "saia": {"A": [130, 18], "s": 1}, "capa": {"A": [169, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [80, 48], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [69, 52], "s": 0.85}, "armas": {"adaga": {"img": "adaga", "G": [37, 280], "T": [275, 26], "s": 0.9}}},
  e_cavm: {"pasta": "img/boneco/e_cavm/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -401], "tronco": {"A": [113, 228]}, "pescoco": [124, 14], "ombroF": [176, 76], "ombroT": [56, 70], "cabeca": {"A": [236, 277], "s": 1}, "cabeloTras": {"A": [119, 51], "onde": [133, 98], "s": 1}, "braco": {"A": [44, 35], "B": [44, 150]}, "antebraco": {"A": [48, 54], "B": [126, 60], "furo": [126, 60], "furoR": 0}, "bracoE": {"img": "braco", "A": [44, 35], "B": [44, 150]}, "antebracoE": {"img": "antebraco", "A": [48, 54], "B": [126, 60], "furo": [126, 60], "furoR": 0}, "coxa": {"A": [51, 10], "B": [51, 161]}, "canela": {"A": [54, 10], "B": [54, 254]}, "saia": {"A": [128, 18], "s": 1}, "capa": {"A": [167, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [69, 49], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [63, 48], "s": 0.85}, "armas": {"espada": {"img": "espada", "G": [44, 289], "T": [320, 1], "s": 0.85}}},
  e_patf: {"pasta": "img/boneco/e_patf/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -447], "tronco": {"A": [118, 228]}, "pescoco": [130, 14], "ombroF": [184, 76], "ombroT": [59, 70], "cabeca": {"A": [268, 300], "s": 1}, "cabeloTras": {"A": [134, 58], "onde": [141, 107], "s": 1}, "braco": {"A": [43, 34], "B": [43, 156]}, "antebraco": {"A": [49, 55], "B": [155, 61], "furo": [155, 61], "furoR": 0}, "bracoE": {"img": "braco", "A": [43, 34], "B": [43, 156]}, "antebracoE": {"img": "antebraco", "A": [49, 55], "B": [155, 61], "furo": [155, 61], "furoR": 0}, "coxa": {"A": [54, 10], "B": [54, 183]}, "canela": {"A": [58, 10], "B": [58, 282]}, "saia": {"A": [130, 18], "s": 1}, "capa": {"A": [162, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [71, 46], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [71, 48], "s": 0.85}, "armas": {"arco": {"img": "arco", "G": [132, 235], "T": [132, 0], "s": 0.95, "flip": false, "corda": [86, 221]}}, "flecha": {"img": "flecha", "nock": [140, 16], "tip": [16, 268]}},
  e_tecf: {"pasta": "img/boneco/e_tecf/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -313], "tronco": {"A": [110, 228]}, "pescoco": [121, 14], "ombroF": [172, 76], "ombroT": [55, 70], "cabeca": {"A": [199, 239], "s": 1}, "cabeloTras": {"A": [162, 60], "onde": [116, 110], "s": 1}, "braco": {"A": [40, 32], "B": [40, 93]}, "antebraco": {"A": [40, 32], "B": [40, 114], "furo": [40, 114], "furoR": 0}, "bracoE": {"img": "braco", "A": [40, 32], "B": [40, 93]}, "antebracoE": {"img": "antebraco", "A": [40, 32], "B": [40, 114], "furo": [40, 114], "furoR": 0}, "coxa": {"A": [40, 10], "B": [40, 105]}, "canela": {"A": [45, 10], "B": [45, 212]}, "saia": {"A": [132, 18], "s": 1}, "capa": {"A": [185, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [71, 52], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [70, 48], "s": 0.85}, "armas": {"cajado": {"img": "cajado", "G": [44, 425], "T": [145, 11], "s": 1.0, "orbe": [145, 11]}}},
  e_lamf: {"pasta": "img/boneco/e_lamf/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -455], "tronco": {"A": [116, 228]}, "pescoco": [128, 14], "ombroF": [182, 76], "ombroT": [58, 70], "cabeca": {"A": [278, 303], "s": 1}, "cabeloTras": {"A": [135, 63], "onde": [144, 108], "s": 1}, "braco": {"A": [43, 34], "B": [43, 149]}, "antebraco": {"A": [52, 58], "B": [154, 65], "furo": [154, 65], "furoR": 0}, "bracoE": {"img": "braco", "A": [43, 34], "B": [43, 149]}, "antebracoE": {"img": "antebraco", "A": [52, 58], "B": [154, 65], "furo": [154, 65], "furoR": 0}, "coxa": {"A": [55, 10], "B": [55, 186]}, "canela": {"A": [58, 10], "B": [58, 288]}, "saia": {"A": [132, 18], "s": 1}, "capa": {"A": [180, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [80, 46], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [72, 50], "s": 0.85}, "armas": {"adaga": {"img": "adaga", "G": [36, 294], "T": [288, 29], "s": 0.9}}},
  e_cavf: {"pasta": "img/boneco/e_cavf/", "escPerna": 1.0, "escBraco": 1.0, "quadril": [0, -420], "tronco": {"A": [108, 228]}, "pescoco": [119, 14], "ombroF": [168, 76], "ombroT": [54, 70], "cabeca": {"A": [233, 250], "s": 1}, "cabeloTras": {"A": [135, 56], "onde": [125, 98], "s": 1}, "braco": {"A": [39, 31], "B": [39, 152]}, "antebraco": {"A": [56, 63], "B": [110, 70], "furo": [110, 70], "furoR": 0}, "bracoE": {"img": "braco", "A": [39, 31], "B": [39, 152]}, "antebracoE": {"img": "antebraco", "A": [56, 63], "B": [110, 70], "furo": [110, 70], "furoR": 0}, "coxa": {"A": [50, 10], "B": [50, 170]}, "canela": {"A": [53, 10], "B": [53, 265]}, "saia": {"A": [118, 18], "s": 1}, "capa": {"A": [168, 20], "s": 0.95}, "ombreiraF": {"img": "ombroF", "A": [68, 50], "s": 0.95}, "ombreiraT": {"img": "ombroT", "A": [66, 47], "s": 0.85}, "armas": {"espada": {"img": "espada", "G": [36, 333], "T": [284, 1], "s": 0.85}}},
  e_patm: {
    pasta: 'img/boneco/e_patm/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -359],
    tronco: { A: [121, 228] }, pescoco: [133, 14], ombroF: [189, 82], ombroT: [58, 76],
    cabeca: { A: [250, 275], s: 1 }, cabeloTras: { A: [134, 36], onde: [139, 89], s: 1 },
    braco: { A: [44, 30], B: [44, 156] }, antebraco: { A: [47, 53], B: [148, 58], furo: [148, 58], furoR: 0 },
    coxa: { A: [54, 10], B: [54, 175] }, canela: { A: [54, 12], B: [54, 277] },
    saia: { A: [132, 18], s: 1 }, capa: { A: [155, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [70, 46], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [68, 48], s: 0.85 },
    flecha: { img: 'flecha', nock: [140, 16], tip: [16, 268] },
    armas: { arco: { img: 'arco', G: [128, 232], T: [128, 0], s: 0.85, flip: false, corda: [86, 218] } },
  },
  e_patf: {
    pasta: 'img/boneco/e_patf/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -367],
    tronco: { A: [118, 228] }, pescoco: [130, 14], ombroF: [184, 82], ombroT: [57, 76],
    cabeca: { A: [252, 286], s: 1 }, cabeloTras: { A: [134, 38], onde: [141, 92], s: 1 },
    braco: { A: [43, 30], B: [43, 160] }, antebraco: { A: [49, 55], B: [155, 61], furo: [155, 61], furoR: 0 },
    coxa: { A: [54, 10], B: [54, 181] }, canela: { A: [54, 12], B: [54, 282] },
    saia: { A: [130, 18], s: 1 }, capa: { A: [162, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [71, 46], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [71, 48], s: 0.85 },
    flecha: { img: 'flecha', nock: [140, 16], tip: [16, 268] },
    armas: { arco: { img: 'arco', G: [132, 235], T: [132, 0], s: 0.85, flip: false, corda: [86, 221] } },
  },
  e_tecm: {
    pasta: 'img/boneco/e_tecm/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -341],
    tronco: { A: [116, 228] }, pescoco: [128, 14], ombroF: [181, 82], ombroT: [56, 76],
    cabeca: { A: [235, 265], s: 1 }, cabeloTras: { A: [128, 35], onde: [131, 86], s: 1 },
    braco: { A: [42, 29], B: [42, 152] }, antebraco: { A: [45, 51], B: [156, 56], furo: [156, 56], furoR: 0 },
    coxa: { A: [52, 10], B: [52, 164] }, canela: { A: [50, 12], B: [50, 264] },
    saia: { A: [132, 18], s: 1 }, capa: { A: [175, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [76, 49], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [66, 50], s: 0.85 },
    armas: { cajado: { img: 'cajado', G: [59, 297], T: [279, 15], s: 1.2 } },
  },
  e_tecf: {
    pasta: 'img/boneco/e_tecf/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -257],
    tronco: { A: [110, 228] }, pescoco: [121, 14], ombroF: [172, 82], ombroT: [53, 76],
    cabeca: { A: [207, 292], s: 1 }, cabeloTras: { A: [162, 40], onde: [116, 94], s: 1 },
    braco: { A: [40, 28], B: [40, 97] }, antebraco: { A: [40, 32], B: [40, 114], furo: [40, 114], furoR: 0 },
    coxa: { A: [40, 10], B: [40, 103] }, canela: { A: [42, 12], B: [42, 212] },
    saia: { A: [132, 18], s: 1 }, capa: { A: [185, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [71, 52], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [70, 48], s: 0.85 },
    armas: { cajado: { img: 'cajado', G: [49, 407], T: [146, 11], s: 1.2 } },
  },
  e_lamm: {
    pasta: 'img/boneco/e_lamm/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -345],
    tronco: { A: [117, 228] }, pescoco: [129, 14], ombroF: [183, 82], ombroT: [56, 76],
    cabeca: { A: [243, 271], s: 1 }, cabeloTras: { A: [128, 36], onde: [136, 87], s: 1 },
    braco: { A: [44, 31], B: [44, 158] }, antebraco: { A: [53, 59], B: [144, 66], furo: [144, 66], furoR: 0 },
    coxa: { A: [52, 10], B: [52, 167] }, canela: { A: [53, 12], B: [53, 266] },
    saia: { A: [130, 18], s: 1 }, capa: { A: [169, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [80, 48], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [69, 52], s: 0.85 },
    armas: { adaga: { img: 'adaga', G: [33, 285], T: [275, 26], s: 0.85 } },
  },
  e_lamf: {
    pasta: 'img/boneco/e_lamf/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -374],
    tronco: { A: [116, 228] }, pescoco: [128, 14], ombroF: [182, 82], ombroT: [56, 76],
    cabeca: { A: [257, 288], s: 1 }, cabeloTras: { A: [135, 42], onde: [144, 93], s: 1 },
    braco: { A: [43, 30], B: [43, 153] }, antebraco: { A: [52, 58], B: [154, 65], furo: [154, 65], furoR: 0 },
    coxa: { A: [55, 10], B: [55, 184] }, canela: { A: [54, 12], B: [54, 288] },
    saia: { A: [132, 18], s: 1 }, capa: { A: [180, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [80, 46], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [72, 50], s: 0.85 },
    armas: { adaga: { img: 'adaga', G: [32, 299], T: [289, 28], s: 0.85 } },
  },
  e_cavm: {
    pasta: 'img/boneco/e_cavm/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -330],
    tronco: { A: [113, 228] }, pescoco: [124, 14], ombroF: [176, 82], ombroT: [54, 76],
    cabeca: { A: [239, 261], s: 1 }, cabeloTras: { A: [119, 34], onde: [133, 84], s: 1 },
    braco: { A: [44, 31], B: [44, 155] }, antebraco: { A: [48, 54], B: [126, 60], furo: [126, 60], furoR: 0 },
    coxa: { A: [51, 10], B: [51, 159] }, canela: { A: [50, 12], B: [50, 254] },
    saia: { A: [128, 18], s: 1 }, capa: { A: [167, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [69, 49], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [63, 48], s: 0.85 },
    armas: { espada: { img: 'espada', G: [43, 290], T: [321, -1], s: 0.8 } },
  },
  e_cavf: {
    pasta: 'img/boneco/e_cavf/', escPerna: 0.85, escBraco: 1.0, quadril: [0, -345],
    tronco: { A: [108, 228] }, pescoco: [119, 14], ombroF: [168, 82], ombroT: [52, 76],
    cabeca: { A: [223, 260], s: 1 }, cabeloTras: { A: [135, 37], onde: [125, 84], s: 1 },
    braco: { A: [39, 27], B: [39, 156] }, antebraco: { A: [56, 63], B: [110, 70], furo: [110, 70], furoR: 0 },
    coxa: { A: [50, 10], B: [50, 168] }, canela: { A: [49, 12], B: [49, 265] },
    saia: { A: [118, 18], s: 1 }, capa: { A: [168, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [68, 50], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [66, 47], s: 0.85 },
    armas: { espada: { img: 'espada', G: [37, 333], T: [285, 0], s: 0.8 } },
  },
  cavf: {
    pasta: 'img/boneco/cavf/', escPerna: 1.0, escBraco: 1.0, quadril: [0, -307],
    tronco: { A: [117, 228] }, pescoco: [129, 14], ombroF: [183, 82], ombroT: [56, 76],
    cabeca: { A: [262, 232], s: 1 }, cabeloTras: { A: [150, 33], onde: [150, 60], s: 1 },
    braco: { A: [38, 10], B: [38, 143] }, antebraco: { A: [46, 10], B: [51, 159], furo: [51, 147], furoR: 0 },
    coxa: { A: [44, 8], B: [44, 106] }, canela: { A: [52, 10], B: [52, 216] },
    saia: { A: [136, 18], s: 1 }, capa: { A: [173, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [68, 55], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [66, 51], s: 0.85 },
    armas: { espada: { img: 'espada', G: [68, 372], T: [68, 0], s: 0.82 } },
  },
  tecf: {
    pasta: 'img/boneco/tecf/', escPerna: 1.0, escBraco: 1.0, quadril: [0, -298],
    tronco: { A: [111, 228] }, pescoco: [122, 14], ombroF: [173, 82], ombroT: [53, 76],
    cabeca: { A: [205, 240], s: 1 }, cabeloTras: { A: [151, 35], onde: [150, 75], s: 1 },
    braco: { A: [44, 10], B: [44, 119] }, antebraco: { A: [38, 10], B: [41, 139], furo: [41, 130], furoR: 0 },
    coxa: { A: [43, 8], B: [43, 108] }, canela: { A: [42, 10], B: [42, 204] },
    saia: { A: [146, 18], s: 1 }, capa: { A: [178, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [71, 51], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [65, 50], s: 0.85 },
    armas: { cajado: { img: 'cajado', G: [62, 330], T: [62, 60], s: 1.0 } },
  },
  lamf: {
    pasta: 'img/boneco/lamf/', escPerna: 1.0, escBraco: 1.0, quadril: [0, -336],
    tronco: { A: [90, 186] }, pescoco: [98, 14], ombroF: [140, 67], ombroT: [43, 62],
    cabeca: { A: [245, 255], s: 1 }, cabeloTras: { A: [144, 38], onde: [175, 60], s: 1 },
    braco: { A: [40, 10], B: [40, 120] }, antebraco: { A: [48, 10], B: [52, 195], furo: [52, 178], furoR: 0 },
    coxa: { A: [46, 8], B: [46, 142] }, canela: { A: [47, 10], B: [47, 214] },
    saia: { A: [140, 18], s: 1 }, capa: { A: [157, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [61, 48], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [54, 48], s: 0.85 },
    armas: { adaga: { img: 'adaga', G: [135, 68], T: [12, 245], s: 1.0 } },
  },
  patf: {
    pasta: 'img/boneco/patf/', escPerna: 1.0, escBraco: 1.0, quadril: [0, -304],
    tronco: { A: [114, 228] }, pescoco: [125, 14], ombroF: [177, 82], ombroT: [54, 76],
    cabeca: { A: [222, 245], s: 1 }, cabeloTras: { A: [147, 35], onde: [150, 70], s: 1 },
    braco: { A: [38, 10], B: [38, 137] }, antebraco: { A: [38, 10], B: [42, 177], furo: [42, 163], furoR: 0 },
    coxa: { A: [40, 8], B: [40, 120] }, canela: { A: [52, 10], B: [52, 199] },
    saia: { A: [136, 18], s: 1 }, capa: { A: [166, 20], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [67, 49], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [62, 55], s: 0.85 },
    flecha: { img: 'flecha', nock: [140, 16], tip: [16, 268] },
    armas: { arco: { img: 'arco', G: [14, 262], T: [70, -100], s: 0.78, flip: true, corda: [90, 250] } },
  },

  tec: {
    pasta: 'img/boneco/tec/', escPerna: 0.85, escBraco: 0.78, quadril: [0, -300],
    tronco: { A: [137, 205] }, pescoco: [137, 22], ombroF: [222, 85], ombroT: [45, 80],
    cabeca: { A: [222, 296], s: 1 }, faixa: { A: [130, 28], s: 0.85, ondeCab: [85, 110], flip: true },
    braco: { A: [60, 18], B: [52, 190] }, antebraco: { A: [55, 18], B: [80, 172], furo: [80, 160], furoR: 0 },
    coxa: { A: [60, 12], B: [60, 100] }, canela: { A: [62, 12], B: [62, 240] },
    saia: { A: [141, 25], s: 1 }, capa: { A: [175, 30], s: 0.95 },
    ombreiraF: { img: 'ombroF', A: [70, 55], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [70, 55], s: 0.85 },
    armas: { cajado: { img: 'cajado', G: [58, 250], T: [112, 70], s: 1.5, orbe: [112, 70] } },
  },
  lam: {
    pasta: 'img/boneco/lam/', escPerna: 0.85, escBraco: 0.78, quadril: [0, -300],
    tronco: { A: [133, 205] }, pescoco: [133, 22], ombroF: [215, 80], ombroT: [40, 78],
    cabeca: { A: [212, 284], s: 1 }, faixa: { A: [205, 70], s: 0.8, ondeCab: [80, 140] },
    braco: { A: [60, 18], B: [55, 198] }, antebraco: { A: [58, 18], B: [82, 172], furo: [84, 160], furoR: 0 },
    coxa: { A: [58, 12], B: [58, 100] }, canela: { A: [64, 12], B: [64, 245] },
    saia: { A: [143, 25], s: 1 }, capa: { A: [140, 25], s: 1 },
    ombreiraF: { img: 'ombroF', A: [67, 55], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [67, 55], s: 0.85 },
    armas: { adaga: { img: 'adaga', G: [152, 72], T: [20, 295], s: 1.0 } },
  },
  pat: {
    pasta: 'img/boneco/pat/', escPerna: 0.85, escBraco: 0.78, quadril: [0, -300],
    tronco: { A: [137, 205] }, pescoco: [137, 22], ombroF: [218, 82], ombroT: [42, 80],
    cabeca: { A: [215, 292], s: 1 }, faixa: { A: [210, 60], s: 0.85, ondeCab: [85, 110] },
    braco: { A: [57, 18], B: [52, 188] }, antebraco: { A: [58, 18], B: [80, 168], furo: [80, 158], furoR: 0 },
    coxa: { A: [60, 12], B: [60, 100] }, canela: { A: [62, 12], B: [62, 245] },
    saia: { A: [143, 25], s: 1 }, capa: { A: [152, 25], s: 1 },
    ombreiraF: { img: 'ombroF', A: [68, 55], s: 0.95 }, ombreiraT: { img: 'ombroT', A: [65, 55], s: 0.85 },
    costas: { img: 'aljava', A: [92, 120], s: 0.95, onde: [-40, 60], rot: 0.45 },
    flecha: { img: 'flecha', nock: [140, 16], tip: [16, 268] },
    armas: { arco: { img: 'arco', G: [26, 188], T: [107, -132], s: 0.95, flip: true, corda: [125, 165] } },
  },
  cav: {
    pasta: 'img/boneco/cav/',
    escPerna: 0.75, escBraco: 0.72,
    quadril: [0, -349],
    tronco: { A: [130, 220] },                 // ponto do tronco que fica no quadril
    pescoco: [134, 25], ombroF: [205, 92], ombroT: [32, 80],
    cabeca: { A: [240, 300], s: 1 },
    faixa: { A: [294, 95], s: 0.6, ondeCab: [125, 165] },
    braco: { A: [70, 20], B: [38, 212] }, antebraco: { A: [55, 30], B: [140, 150], furo: [148, 127], furoR: 13 },
    coxa: { A: [70, 15], B: [60, 195] }, canela: { A: [75, 15], B: [77, 230] },
    saia: { A: [150, 28], s: 0.78 }, capa: { A: [213, 34], s: 0.82 },
    ombreiraF: { img: 'ombroF', A: [105, 70], s: 0.62 }, ombreiraT: { img: 'ombroT', A: [90, 65], s: 0.55 },
    olhos: { centro: [262, 238], fech: { c: [108, 51], s: 0.74 }, grito: { c: [94, 50], s: 0.92 }, pele: '#f6d3b8' },
    armas: {
      espada: { img: 'espada', G: [110, 225], T: [527, 14], s: 0.62 },
      adaga: { img: 'adaga', G: [44, 190], T: [44, 0], s: 1.25 },
      cajado: { img: 'cajado', G: [80, 265], T: [80, 0], s: 1.3 },
      arco: { img: 'arco', G: [42, 213], T: [42, 0], s: 1.15, flip: true, corda: [138, 205] },
      machado: { img: 'machado', G: [95, 290], T: [95, 20], s: 1.05 },
    },
  },
};
const BONECO_ESC_ARMA = 1.18; // armas um pouco maiores
const bonRGB = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
const _silC = {}, _glC = {}, _fxC = {};
function bonSilhueta(src, im, cor) { const k = im.src + cor; if (_silC[k]) return _silC[k]; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return (_silC[k] = c); }
function bonGlow(src, im, cor) { const k = im.src + cor; if (_glC[k]) return _glC[k]; const pad = 40, c = document.createElement('canvas'); c.width = im.naturalWidth + pad * 2; c.height = im.naturalHeight + pad * 2; const x = c.getContext('2d');
  x.filter = 'blur(16px)'; x.drawImage(bonSilhueta(src, im, cor), pad, pad); x.drawImage(bonSilhueta(src, im, cor), pad, pad); x.filter = 'none'; return (_glC[k] = { cv: c, pad }); }
function bonFaixaBrilho(src, im, cor, f) { const q = Math.round(f * 20), k = src + cor + q; if (_fxC[k]) return _fxC[k]; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
  const H = c.height, y = H * (1.2 - q / 20 * 1.4), g = x.createLinearGradient(0, y - 60, 0, y + 60); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, c.width, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); return (_fxC[k] = c); }
const _bonImg = {}; let _bonMaoT = null;
const BONECO_TROCA = {}; // imagem original -> imagem trocada no Editor de Montagem
function bonImg(src) { src = BONECO_TROCA[src] || src; if (!_bonImg[src]) { const i = new Image(); i.src = src; _bonImg[src] = i; } return _bonImg[src]; }
try { fetch('/api/boneco-imagens').then(r => r.ok ? r.json() : {}).then(d => Object.assign(BONECO_TROCA, d || {})).catch(() => { }); } catch (e) { }
const bonOk = i => i && i.complete && i.naturalWidth > 0;
const _escuro = {};
function bonEscura(src, im) { src = im.src; if (_escuro[src]) return _escuro[src]; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(20,10,40,0.38)'; x.fillRect(0, 0, c.width, c.height); return (_escuro[src] = c); }

// desenha uma peça com a junta A em (0,0) e o osso A→B apontando para o ângulo `dir` (0 = para baixo)
function bonPeca(c, D, nome, dir, esc, escura, troca, _x, volta) {
  if (volta) { const [bx, by] = bonFim(0, 0, dir, volta); c.save(); c.translate(-bx, -by); bonPeca(c, D, nome, dir, esc, escura, troca); c.restore(); return; }
  const P = D[nome], src = D.pasta + (troca || P.img || nome) + '.png', im = bonImg(src); if (!bonOk(im)) return;
  const A = P.A, B = P.B || [A[0], A[1] + 100];
  c.save();
  // ângulo do osso na imagem (medido a partir de "para baixo", positivo = para a esquerda)
  const angImg = Math.atan2(-(B[0] - A[0]), B[1] - A[1]);
  c.rotate(dir - angImg); const s = (P.s || 1) * (esc || 1); c.scale(s, s);
  c.drawImage(escura ? bonEscura(src, im) : im, -A[0], -A[1]);
  c.restore();
}
// ponto `pt` da imagem da peça, relativo à junta, depois de girar para `dir`
function bonPonto(P, dir, esc, pt) { const A = P.A, B = P.B, angImg = Math.atan2(-(B[0] - A[0]), B[1] - A[1]), a = dir - angImg, s = (P.s || 1) * (esc || 1), x = (pt[0] - A[0]) * s, y = (pt[1] - A[1]) * s;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }
function bonComprimento(P) { const A = P.A, B = P.B; return Math.hypot(B[0] - A[0], B[1] - A[1]) * (P.s || 1); }
// posição do fim do osso após rotação dir (0 = baixo, + = gira para trás/esquerda)
const bonFim = (x, y, dir, L) => [x - Math.sin(dir) * L, y + Math.cos(dir) * L];

/* ---------- poses ---------- */
function bonPose(o) {
  const t = o.t || 0, A = o.arma || 'espada', resp = Math.sin(t * 2.4);
  const P = { bob: resp * 2, incl: 0, cab: Math.sin(t * 1.1) * 0.03, coxaF: 0, canF: 0, coxaT: 0, canT: 0, braF: -0.25, antF: -0.9, braT: 0.2, antT: -0.5, arma: 0.9, capa: 0.05 + Math.sin(t * 1.6) * 0.04, golpe: null, grito: false };
  P.braF += resp * 0.03; P.braT -= resp * 0.03;
  if (A === 'cajado') { P.braF = -1.2 + resp * 0.03; P.antF = -0.15; P.arma = 0.05; P.braT = 0.25; P.antT = -0.35; }
  if (A === 'arco') { P.braF = -0.15; P.antF = -0.5; P.arma = 1.05; }
  if (o.anim === 'correr') {
    const f = o.fase != null ? o.fase : t * 10, s = Math.sin(f);
    P.bob = -Math.abs(Math.cos(f)) * 12; P.incl = 0.1; P.cab = -0.05;
    P.coxaF = -s * 0.7; P.canF = Math.max(0, s) * 1.0 + 0.1; P.coxaT = s * 0.7; P.canT = Math.max(0, -s) * 1.0 + 0.1;
    P.braT = -s * 0.6; P.antT = -0.9; P.braF = s * 0.5 - 0.2; P.capa = 0.45 + Math.sin(f * 2) * 0.1;
  }
  if (o.anim === 'atacar') {
    const k = o.k || 0, g = k < 0.3 ? -k / 0.3 : k < 0.48 ? -1 + (k - 0.3) / 0.18 * 2 : 1 - (k - 0.48) / 0.52 * 1;
    P.golpe = g; P.grito = k > 0.25 && k < 0.7; P.capa = 0.25 + Math.max(0, g) * 0.25;
    P.coxaF = -0.35 - Math.max(0, g) * 0.2; P.canF = 0.25; P.coxaT = 0.35; P.canT = 0.15; P.incl = g * 0.1;
    if (A === 'espada' || A === 'machado') { P.braF = -2.7 + (g + 1) * 1.15; P.antF = -0.4 + (g + 1) * 0.15; P.arma = 0.2 + (g + 1) * 0.55; P.braT = 0.4 - g * 0.3; }
    if (A === 'adaga') { P.braF = -2.5 + (g + 1) * 1.05; P.antF = -0.5; P.arma = 0.4 + (g + 1) * 0.6; const g2 = Math.max(-1, Math.min(1, g * 1.3 - 0.35)); P.braT = -2.3 + (g2 + 1) * 1.0; P.antT = -0.5; P.arma2 = 0.4 + (g2 + 1) * 0.6; }
    if (A === 'cajado') { P.braF = g < 0 ? -1.0 + g * 1.4 : -1.6; P.antF = g < 0 ? -0.4 : -0.05; P.arma = g < 0 ? -0.2 : 0.9; }
    if (A === 'arco') { // braço do arco esticado à frente, a outra mão puxa a corda até o rosto e solta a flecha
      const puxa = k < 0.42 ? Math.min(1, k / 0.35) : 0; P.puxa = puxa; P.solta = k >= 0.42 ? (k - 0.42) / 0.58 : 0; P.grito = false;
      P.braF = -1.5; P.antF = -0.05; P.arma = 0; P.incl = -0.04 - puxa * 0.04;
      P.braT = 1.35 + puxa * 0.2 + P.solta * 0.15; P.antT = -2.75 - puxa * 0.15; /* cotovelo vai só para trás, na altura do ombro */ P.coxaF = -0.3; P.coxaT = 0.3; P.canF = 0.15; P.canT = 0.1; }
  }
  if (o.anim === 'minerar') { const k = ((t * 1.6) % 1), g = k < 0.45 ? -k / 0.45 : k < 0.6 ? -1 + (k - 0.45) / 0.15 * 2 : 1 - (k - 0.6) / 0.4; P.braF = -2.6 + (g + 1) * 1.2; P.antF = -0.3; P.arma = 0.1 + (g + 1) * 0.6; P.incl = g * 0.08; }
  if (o.anim === 'montado') { P.coxaF = -1.45; P.canF = 1.35; P.coxaT = -1.3; P.canT = 1.3; P.bob = Math.sin(t * 6) * 3; }
  return P;
}

// pose de guarda (parado/correndo) com o braço novo segurando a arma na frente do peito
const BONECO_GUARDA = { espada: 0.75, machado: 0.75, adaga: 0.6, cajado: 0.12, arco: 0.4, picareta: 0.7 };
function bonPoseTroca(P, o, D) {
  if (!D.bracoE || o.anim === 'atacar' || o.anim === 'minerar' || o.anim === 'montado') return P;
  const t = o.t || 0, resp = Math.sin(t * 2.4), anda = o.anim === 'correr' ? Math.sin(o.fase != null ? o.fase : t * 10) : 0, a = o.arma || 'espada';
  P.braF = -0.85 + resp * 0.03 + anda * 0.12; P.antF = -0.5 + anda * 0.1; /* braço estendido à frente, como nos modelos */
  P.arma = (BONECO_GUARDA[a] ?? 0.6) + resp * 0.02;
  P.braT = 0.22 - resp * 0.03 - anda * 0.45; P.antT = -0.05 - Math.max(0, anda) * 0.3; P.arma2 = 0.35;
  if (a === 'arco') { P.braF = -1.15 + resp * 0.02 + anda * 0.15; P.antF = -0.2 + anda * 0.05; P.arma = 0.05 + resp * 0.02; } // arqueiro: braço quase reto, arco baixo ao lado
  P.trocaGuarda = true; return P;
}

/* ---------- arma ---------- */
function bonArma(c, D, nome, dir, P, o) {
  const W = D.armas[nome];
  if (!W) { if (typeof desenharArma === 'function') { c.save(); c.rotate(dir); c.scale(8, 8); c.rotate(-Math.PI / 2); try { desenharArma(c, nome, o.armaCor, 0, 0, 2, null, 0); } catch (e) { } c.restore(); } return; } const im = bonImg(D.pasta + W.img + '.png'); if (!bonOk(im)) return;
  const angImg = Math.atan2((W.T[0] - W.G[0]) * (W.flip ? -1 : 1), -(W.T[1] - W.G[1])); // ângulo da lâmina na imagem a partir de "para cima", + = horário
  const V = o.vis || {}, ref = V.ref || 0, t = o.t || 0, ES = BONECO_ESC_ARMA * W.s;
  c.save(); c.rotate(dir - angImg); c.scale(ES * (W.flip ? -1 : 1), ES);
  // energia do refino/raridade: silhueta brilhante pulsando atrás da arma
  if (V.cor) { const src = D.pasta + W.img + '.png', pul = 0.75 + Math.sin(t * (ref >= 12 ? 6 : 4)) * 0.25, nv = ref >= 12 ? 3 : ref >= 10 ? 2 : ref >= 6 ? 1.8 : 0.9;
    const sil = bonSilhueta(src, im, V.cor), gl = bonGlow(src, im, V.cor);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = Math.min(1, 0.45 * nv * pul); c.drawImage(gl.cv, -W.G[0] - gl.pad, -W.G[1] - gl.pad);
    if (ref >= 10) { const e = 1 + 0.06 * pul; c.save(); c.translate(-W.G[0] + im.naturalWidth / 2, -W.G[1] + im.naturalHeight / 2); c.scale(e, e); c.globalAlpha = 0.5 * pul; c.drawImage(gl.cv, -im.naturalWidth / 2 - gl.pad, -im.naturalHeight / 2 - gl.pad); c.restore(); }
    c.globalAlpha = Math.min(1, 0.25 * nv); c.drawImage(sil, -W.G[0] - 3, -W.G[1]); c.drawImage(sil, -W.G[0] + 3, -W.G[1]); c.drawImage(sil, -W.G[0], -W.G[1] - 3); c.drawImage(sil, -W.G[0], -W.G[1] + 3);
    c.restore(); }
  c.drawImage(im, -W.G[0], -W.G[1]);
  if (V.cor && ref >= 6) { // brilho correndo pela arma
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 + (ref >= 12 ? 0.25 : 0); c.drawImage(bonFaixaBrilho(D.pasta + W.img + '.png', im, V.cor, (t * 0.6) % 1), -W.G[0], -W.G[1]); c.restore(); }
  c.restore();
  // partículas de energia saindo da arma
  if (V.cor && (ref >= 6 || (V.rar || 0) >= 4)) { const rgb = bonRGB(V.cor), n = ref >= 12 ? 14 : ref >= 10 ? 10 : ref >= 6 ? 6 : 4, vx = (W.T[0] - W.G[0]) * (W.flip ? -1 : 1) * ES, vy = (W.T[1] - W.G[1]) * ES;
    c.save(); c.rotate(dir - angImg); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const f = (t * (ref >= 12 ? 0.9 : 0.55) + i / n) % 1, a = (i * 2.399) % 6.283, r = 30 + (i % 3) * 18;
      const x = vx * ((i * 0.37) % 1) + Math.cos(a + t) * r * 0.4, y = vy * ((i * 0.37) % 1) + Math.sin(a + t) * r * 0.4 - f * 90;
      c.fillStyle = `rgba(${rgb},${Math.sin(f * Math.PI) * 0.95})`; c.shadowColor = `rgb(${rgb})`; c.shadowBlur = 14; c.beginPath(); c.arc(x, y, ref >= 12 ? 7 : 5, 0, 6.283); c.fill(); }
    if (ref >= 12) { c.strokeStyle = `rgba(${rgb},0.85)`; c.lineWidth = 3; c.shadowBlur = 18; for (let j = 0; j < 2; j++) { const s0 = ((t * 3 + j * 0.5) % 1); c.beginPath(); let px = vx * s0, py = vy * s0; c.moveTo(px, py);
      for (let q = 0; q < 4; q++) { px += vx * 0.07 + (Math.sin(t * 40 + q * 3 + j) * 26); py += vy * 0.07 + (Math.cos(t * 37 + q * 2 + j) * 26); c.lineTo(px, py); } c.stroke(); } }
    c.restore(); }
  if (nome === 'cajado') { // orbe pulsando e explosão arcana na ponta
    c.save(); c.rotate(dir - angImg); const tip = [(W.T[0] - W.G[0]) * W.s * BONECO_ESC_ARMA, (W.T[1] - W.G[1] + 40) * W.s * BONECO_ESC_ARMA], t = o.t || 0, g = P.golpe;
    c.translate(tip[0], tip[1]); c.globalCompositeOperation = 'lighter';
    const r = 50 + Math.sin(t * 4) * 8 + (g > 0 ? g * 140 : 0), gr = c.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, `rgba(220,240,255,${g > 0 ? 0.95 - g * 0.6 : 0.5})`); gr.addColorStop(0.4, `rgba(80,160,255,${g > 0 ? 0.7 - g * 0.5 : 0.25})`); gr.addColorStop(1, 'rgba(40,80,255,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fill();
    if (g > 0) { c.strokeStyle = `rgba(170,220,255,${1 - g})`; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 40 + g * 260, 0, 6.283); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + g; c.beginPath(); c.moveTo(Math.cos(a) * g * 60, Math.sin(a) * g * 60); c.lineTo(Math.cos(a) * (g * 280 + 30), Math.sin(a) * (g * 280 + 30)); c.stroke(); } }
    c.restore(); }
  if (W.corda && P.golpe != null) { // corda puxada + flecha (no referencial do arco: +x = frente)
    c.save(); c.rotate(dir - angImg); const s = W.s * BONECO_ESC_ARMA, cx = -W.corda[0] * s, cy = W.corda[1] * s; let px = cx;
    if (P.puxa && _bonMaoT) { const q = c.getTransform().inverse().transformPoint(_bonMaoT); px = cx + (Math.min(cx, q.x) - cx) * Math.min(1, P.puxa * 1.4); }
    c.strokeStyle = '#f4ecd0'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, -cy); c.lineTo(px, 0); c.lineTo(cx, cy); c.stroke();
    const FL = D.flecha, fim = FL && bonImg(D.pasta + FL.img + '.png');
    if (!P.solta && fim && bonOk(fim)) { const dx = FL.tip[0] - FL.nock[0], dy = FL.tip[1] - FL.nock[1], Lf = Math.hypot(dx, dy), k = 360 / Lf;
      c.save(); c.translate(px, 0); c.rotate(-Math.atan2(dy, dx)); c.scale(k, k); c.drawImage(fim, -FL.nock[0], -FL.nock[1]); c.restore(); }
    else if (!P.solta) { c.strokeStyle = '#8a5a30'; c.lineWidth = 7; c.beginPath(); c.moveTo(px, 0); c.lineTo(px + 330, 0); c.stroke();
      c.fillStyle = '#dfe8f4'; c.strokeStyle = '#1a1020'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + 362, 0); c.lineTo(px + 326, -14); c.lineTo(px + 326, 14); c.closePath(); c.stroke(); c.fill();
      c.fillStyle = '#e8c060'; c.beginPath(); c.moveTo(px, 0); c.lineTo(px + 28, -14); c.lineTo(px + 40, 0); c.lineTo(px + 28, 14); c.closePath(); c.fill();
      if (P.puxa > 0.6) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(140,200,255,0.5)'; c.shadowColor = '#8cc8ff'; c.shadowBlur = 25; c.beginPath(); c.arc(px + 345, 0, 14 * P.puxa, 0, 6.283); c.fill(); c.restore(); } }
    else { const d = 360 + P.solta * 1400, f = P.solta; c.save(); c.globalCompositeOperation = 'lighter';
      const gr = c.createLinearGradient(d - 420, 0, d, 0); gr.addColorStop(0, 'rgba(120,190,255,0)'); gr.addColorStop(1, `rgba(220,240,255,${1 - f * 0.7})`);
      c.strokeStyle = gr; c.lineWidth = 12; c.shadowColor = '#8cc8ff'; c.shadowBlur = 30; c.beginPath(); c.moveTo(d - 420, 0); c.lineTo(d, 0); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(d + 34, 0); c.lineTo(d, -14); c.lineTo(d, 14); c.fill(); c.restore(); }
    c.restore(); }
}
function bonRastro(c, x, y, P, nome) {
  const g = P.golpe; if (g == null || g < -0.3 || g > 0.85 || !(nome === 'espada' || nome === 'adaga' || nome === 'machado')) return;
  const q = (g + 0.3) / 1.15, cor = nome === 'adaga' ? '200,120,255' : '255,225,150';
  c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${cor},${0.9 * (1 - q)})`; c.shadowColor = `rgb(${cor})`; c.shadowBlur = 30; c.lineWidth = 34 * (1 - q) + 6;
  c.beginPath(); c.arc(120, 60, nome === 'adaga' ? 220 : 300, -1.5, -1.5 + q * 2.4); c.stroke(); c.restore();
}

/* ---------- personagem ---------- */
function desenharBoneco(c, o) {
  if (BONECO_DEF[o.def] && BONECO_DEF[o.def].v3) return desenharBonecoV3(c, o, BONECO_DEF[o.def]);
  const D = BONECO_DEF[o.def || 'cav'], P = bonPoseTroca(bonPose(o), o, D), t = o.t || 0, arma = o.arma || 'espada';
  c.save(); c.scale((o.dir || 1) * (o.esc || 1), o.esc || 1);
  if (o.anim !== 'montado') { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, 0, 130, 26, 0, 0, Math.PI * 2); c.fill(); }
  c.translate(0, P.bob);
  const [hx, hy] = D.quadril, T = D.tronco.A;
  const pescoco = [hx + D.pescoco[0] - T[0], hy + D.pescoco[1] - T[1]];
  // inclinação do tronco gira tudo acima do quadril
  const corpo = (fn) => { c.save(); c.translate(hx, hy); c.rotate(P.incl); c.translate(-hx, -hy); fn(); c.restore(); };
  const perna = (x, coxa, can, escura) => { c.save(); c.translate(x, hy); bonPeca(c, D, 'coxa', coxa, D.escPerna, escura);
    const L = bonComprimento(D.coxa) * D.escPerna, [kx, ky] = bonFim(0, 0, coxa, L); c.translate(kx, ky); bonPeca(c, D, 'canela', coxa + can, D.escPerna, escura); c.restore(); };
  const braco = (pt, b1, b2, escura, mao, seco, captura, novo) => { const esq = !!(novo && D.bracoE), nb = esq ? 'bracoE' : 'braco', na = esq ? 'antebracoE' : 'antebraco', esc2 = esq ? false : escura;
    if (esq && D.bracoInt && !seco) { // braço novo inteiro, sem emenda no cotovelo: gira só no ombro
      const Q = D.bracoInt, im = bonImg(D.pasta + 'bracoInt.png'), k = Q.s * D.escBraco;
      const L1 = bonComprimento(D.bracoE) * D.escBraco, L2 = bonComprimento(D.antebracoE) * D.escBraco;
      const [e1x, e1y] = bonFim(0, 0, b1, L1), [e2x, e2y] = bonFim(0, 0, b1 + b2, L2), tx = e1x + e2x, ty = e1y + e2y;
      const vx = (Q.F[0] - Q.S[0]) * k, vy = (Q.F[1] - Q.S[1]) * k, rot = Math.atan2(ty, tx) - Math.atan2(vy, vx);
      c.save(); c.translate(pt[0], pt[1]);
      const hx = vx * Math.cos(rot) - vy * Math.sin(rot), hy = vx * Math.sin(rot) + vy * Math.cos(rot);
      if (mao) { c.save(); c.translate(hx, hy); mao(b1 + b2); c.restore(); }
      if (bonOk(im)) { c.save(); c.rotate(rot); c.scale(k, k); c.drawImage(im, -Q.S[0], -Q.S[1]); c.restore(); }
      c.restore(); return; }
    const manga = escura === 'T' && D.mangaT;
    c.save(); c.translate(pt[0], pt[1]); if (!seco && !esq && !manga) bonPeca(c, D, nb, b1, D.escBraco, esc2);
    const L1 = manga ? 0 : bonComprimento(D[nb]) * D.escBraco, [ex, ey] = bonFim(0, 0, b1, L1); c.translate(ex, ey);
    const F = D[na], [fx, fy] = F.furo ? bonPonto(F, b1 + b2, D.escBraco, F.furo) : bonFim(0, 0, b1 + b2, bonComprimento(F) * D.escBraco);
    // arma atrás do punho; depois da mão, o cabo é redesenhado só dentro do furo do punho (parece atravessar a mão)
    if (captura || (escura && !troca)) { const m = c.getTransform(); _bonMaoT = m.transformPoint(new DOMPoint(fx, fy)); }
    if (seco) { c.restore(); return; }
    if (mao) { c.save(); c.translate(fx, fy); mao(b1 + b2); c.restore(); }
    bonPeca(c, D, na, b1 + b2, D.escBraco, esc2);
    if (esq && !seco && !D.semOmbreira) bonPeca(c, D, nb, b1, D.escBraco, false, null, -b1 - b2, L1); // braço por cima do cotovelo: sem vão na dobra
    if (mao && F.furoR) { c.save(); c.translate(fx, fy); c.beginPath(); c.arc(0, 0, F.furoR * D.escBraco, 0, 6.283); c.clip(); mao(b1 + b2); c.restore(); }
    c.restore(); };
  const oF = [hx + D.ombroF[0] - T[0], hy + D.ombroF[1] - T[1]], oT = [hx + D.ombroT[0] - T[0], hy + D.ombroT[1] - T[1]];
  // capa (atrás de tudo)
  corpo(() => { c.save(); c.translate(pescoco[0] - 30, pescoco[1] + 20); c.rotate(P.capa * 0.5); c.transform(1, 0, -P.capa * 0.6, 1, 0, 0); bonPeca(c, D, 'capa', 0, 1, true); c.restore(); });
  // cabelo longo de trás (personagens femininas): atrás do corpo, balança com o movimento
  if (D.cabeloTras) corpo(() => { const K = D.cabeloTras, H = D.cabeca, im = bonImg(D.pasta + 'cabeloTras.png'); if (!bonOk(im)) return;
    c.save(); c.translate(pescoco[0] + (D.cabDx || 0), pescoco[1] + (D.cabDy != null ? D.cabDy : -12)); c.rotate(P.cab); c.translate(K.onde[0] - H.A[0], K.onde[1] - H.A[1]); c.rotate(P.capa * 0.35 + Math.sin(t * 1.7) * 0.03); c.scale(K.s, K.s); c.drawImage(im, -K.A[0], -K.A[1]); c.restore(); });
  // faixa da cabeça atrás
  const cab = () => { c.save(); c.translate(pescoco[0] + (D.cabDx || 0), pescoco[1] + (D.cabDy != null ? D.cabDy : -12)); c.rotate(P.cab + (P.golpe != null ? -P.incl * 0.6 : 0));
    const H = D.cabeca, F = D.faixa;
    if (F) { c.save(); c.translate(F.ondeCab[0] - H.A[0], F.ondeCab[1] - H.A[1]); c.rotate(-0.1 + Math.sin(t * 3) * 0.08 + P.capa * 0.4); c.scale(F.s * (F.flip ? -1 : 1), F.s); const fi = bonImg(D.pasta + 'faixa.png'); if (bonOk(fi)) c.drawImage(fi, -F.A[0], -F.A[1]); c.restore(); }
    const pisca = (t * 0.7) % 4 < 0.12; // troca a cabeça inteira: normal / gritando / piscando
    bonPeca(c, D, 'cabeca', 0, 1, false, P.grito ? 'cabeca_grito' : pisca ? 'cabeca_piscando' : null);
    c.restore(); };
  // braço de trás (atrás do corpo), perna de trás
  const arcoAt = arma === 'arco' && P.golpe != null, troca = !!D.bracoE;
  const maoArma = d => { const ang = (arma === 'adaga' && o.anim !== 'atacar' && !P.trocaGuarda) ? d + 1.6 : P.arma; bonArma(c, D, arma, arma === 'arco' ? P.arma : ang, P, o); };
  const maoAdaga2 = arma === 'adaga' && o.anim === 'atacar' ? (d => bonArma(c, D, 'adaga', P.arma2, P, o)) : null; // 2ª adaga só aparece no golpe
  if (troca) { // braço original fica atrás (livre / 2ª adaga / puxa a corda); o braço novo, na frente, segura a arma
    if (!arcoAt) braco(D.semOmbreira ? oT : [oT[0] - 20, oT[1] + 2], P.braT, P.antT, D.mangaT ? 'T' : false, maoAdaga2, false, true); // braço de trás com cor cheia, um pouco mais para trás para aparecer
  } else if (!arcoAt) braco(oT, P.braT, P.antT, true, maoAdaga2);
  if (o.anim !== 'montado') perna(hx - 40, P.coxaT, P.canT, true);
  perna(hx + 30, P.coxaF, P.canF, false);
  corpo(() => {
    if (troca && !D.bracoInt) { c.save(); c.translate(oF[0], oF[1]); bonPeca(c, D, 'bracoE', P.braF, D.escBraco, false); c.restore(); } // braço (parte de cima) atrás do peito
    if (D.costas) { const K = D.costas, im = bonImg(D.pasta + K.img + '.png'); if (bonOk(im)) { c.save(); c.translate(pescoco[0] + K.onde[0], pescoco[1] + K.onde[1]); c.rotate(K.rot); c.scale(K.s, K.s); c.drawImage(bonEscura(D.pasta + K.img + '.png', im), -K.A[0], -K.A[1]); c.restore(); } }
    c.save(); c.translate(hx, hy - 30); bonPeca(c, D, 'saia', 0, 1); c.restore();
    c.save(); c.translate(hx, hy); bonPeca(c, D, 'tronco', 0, 1); c.restore();
    c.save(); c.translate(oT[0], oT[1]); if (!D.semOmbreira) bonPeca(c, D, 'ombreiraT', 0, 1, true); c.restore();
    if (!troca) { cab(); if (arcoAt) braco(oT, P.braT, P.antT, true, null, false, true); }
    else if (arcoAt) braco(oT, P.braT, P.antT, true, null, true, true); // só calcula onde está a mão que puxa a corda
    bonRastro(c, oF[0], oF[1], P, arma);
    braco(oF, P.braF, P.antF, false, maoArma, false, false, troca);
    if (!troca) { c.save(); c.translate(oF[0], oF[1]); bonPeca(c, D, 'ombreiraF', 0, 1); c.restore(); }
    if (troca) { cab(); if (arcoAt) braco(oT, P.braT, P.antT, false, null, false, true); }
  });
  c.restore();
}


/* ---------- bonecos v3: pranchas novas (peças separadas por classe/gênero) ---------- */
// pose parada/andando igual às artes montadas: braços baixos, arma na mão ao lado do corpo
function bonPoseV3(o) {
  const P = bonPose(o); if (o.anim === 'atacar' || o.anim === 'minerar' || o.anim === 'montado') return P;
  const t = o.t || 0, resp = Math.sin(t * 2.4), anda = o.anim === 'correr' ? Math.sin(o.fase != null ? o.fase : t * 10) : 0, a = o.arma || 'espada';
  P.braF = -0.18 + resp * 0.03 + anda * 0.35; P.antF = -0.45 + anda * 0.15;
  P.braT = 0.12 - resp * 0.03 - anda * 0.35; P.antT = -0.25 - Math.max(0, anda) * 0.3;
  if (a === 'espada' || a === 'machado') P.arma = 2.3 + resp * 0.03;         // lâmina para baixo e à frente
  else if (a === 'adaga') { P.arma = 2.55 + resp * 0.03; P.arma2 = 2.5; }   // uma adaga em cada mão
  else if (a === 'cajado') { P.braF = -0.32 + resp * 0.02 + anda * 0.2; P.antF = -0.55; P.arma = 0.06 + resp * 0.02; }
  else if (a === 'arco') { P.braF = -0.38 + resp * 0.02 + anda * 0.25; P.antF = -0.35; P.arma = 0.08 + resp * 0.02; }
  else P.arma = 2.3;
  P.guarda = true; return P;
}
/* ---------- ajustes de montagem feitos no Editor (dados/boneco_ajustes.json) ---------- */
let BONECO_AJ = {};
const BONECO_AJ_PECAS = ['tronco', 'saia', 'cabeca', 'cabeloTras', 'capa', 'costas', 'ombreira', 'bracoF', 'anteF', 'arma', 'bracoT', 'anteT', 'arma2', 'coxaF', 'canelaF', 'coxaT', 'canelaT'];
function bonAjCarregar() { try { fetch('/api/boneco-ajustes').then(r => r.ok ? r.json() : {}).then(d => { if (d && typeof d === 'object') BONECO_AJ = d; }).catch(() => { }); } catch (e) { } }
bonAjCarregar();
function desenharBonecoV3(c, o, D) {
  const P = o.pose || bonPoseV3(o), t = o.t || 0, arma = o.arma || 'espada';
  const AJ = o.aj || BONECO_AJ[o.def] || {}, AM = (AJ.modos && AJ.modos[o.anim || 'parado']) || {}; // ajuste geral + ajuste só deste modo (correr, atacar, montado, minerar)
  const VE = k => !((AJ[k] && AJ[k].oculta) || (AM[k] && AM[k].oculta));
  const J = k => { const v = AJ[k] || {}, m = AM[k] || {}; return { x: (v.x || 0) + (m.x || 0), y: (v.y || 0) + (m.y || 0), r: (v.r || 0) + (m.r || 0), s: (v.s || 1) * (m.s || 1) }; };
  c.save(); c.scale((o.dir || 1) * (o.esc || 1), o.esc || 1);
  if (o.anim !== 'montado' && !o.semSombra) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, 0, 130, 26, 0, 0, Math.PI * 2); c.fill(); }
  c.translate(0, P.bob);
  const [hx, hy] = D.quadril, T = D.tronco.A, rel = p => [hx + p[0] - T[0], hy + p[1] - T[1]];
  const pescoco = rel(D.pescoco), oF = rel(D.ombroF), oT = rel(D.ombroT);
  const corpo = fn => { c.save(); c.translate(hx, hy); c.rotate(P.incl); c.translate(-hx, -hy); fn(); c.restore(); };
  const img = n => { const i = bonImg(D.pasta + n + '.png'); return bonOk(i) ? i : null; };
  const solta = (n, x, y, A, rot, s, escura) => { const i = img(n); if (!i) return; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s || 1, s || 1); c.drawImage(escura ? bonEscura(D.pasta + n + '.png', i) : i, -A[0], -A[1]); c.restore(); };
  const marca = (k, x, y) => { if (o.marcas) { o.marcas[k] = c.getTransform().transformPoint(new DOMPoint(x, y)); if (o.quadros) o.quadros[k] = c.getTransform(); } };
  // peças extras (adicionadas no editor): presas num osso, atrás ou na frente dele
  const EXT = AJ.extras || [];
  const extras = (osso, camada) => { for (const e of EXT) { if (e.osso !== osso || (e.camada || 'frente') !== camada) continue; const i = bonImg(e.url); const j = J('extra:' + e.id);
      c.save(); c.translate(j.x, j.y); marca('extra:' + e.id, 0, 0); c.rotate(j.r); c.scale(j.s, j.s); if (bonOk(i)) c.drawImage(i, -i.naturalWidth / 2, -i.naturalHeight / 2); c.restore(); } };
  const noOsso = (osso, fn) => { extras(osso, 'atras'); fn(); extras(osso, 'frente'); };
  const perna = (x, coxa, can, escura, lado) => { const jc = J('coxa' + lado), jk = J('canela' + lado);
    c.save(); c.translate(x + jc.x, hy + jc.y); marca('coxa' + lado, 0, 0); const a1 = coxa + jc.r, e1 = D.escPerna * jc.s;
    c.save(); c.rotate(a1); extras('coxa' + lado, 'atras'); c.restore(); if (VE('coxa' + lado)) bonPeca(c, D, 'coxa', a1, e1, escura); c.save(); c.rotate(a1); extras('coxa' + lado, 'frente'); c.restore();
    const [kx, ky] = bonFim(0, 0, a1, bonComprimento(D.coxa) * e1); c.translate(kx + jk.x, ky + jk.y); marca('canela' + lado, 0, 0);
    const a3 = a1 + can + jk.r; c.save(); c.rotate(a3); extras('canela' + lado, 'atras'); c.restore(); if (VE('canela' + lado)) bonPeca(c, D, 'canela', a3, D.escPerna * jk.s, escura); c.save(); c.rotate(a3); extras('canela' + lado, 'frente'); c.restore(); c.restore(); };
  let maoPuxa = null;
  const braco = (pt, b1, b2, escura, mao, lado) => { const jb = J('braco' + lado), ja = J('ante' + lado);
    c.save(); c.translate(pt[0] + jb.x, pt[1] + jb.y); marca('braco' + lado, 0, 0);
    const a1 = b1 + jb.r, e1 = D.escBraco * jb.s, L1 = bonComprimento(D.braco) * e1, [ex, ey] = bonFim(0, 0, a1, L1);
    c.save(); c.rotate(a1); extras('braco' + lado, 'atras'); c.restore(); if (VE('braco' + lado)) bonPeca(c, D, 'braco', a1, e1, escura);
    c.translate(ex + ja.x, ey + ja.y); marca('ante' + lado, 0, 0);
    const a2 = a1 + b2 + ja.r, e2 = D.escBraco * ja.s, F = D.antebraco, [fx, fy] = bonPonto(F, a2, e2, F.furo);
    maoPuxa = c.getTransform().transformPoint(new DOMPoint(fx, fy));
    const frente = mao && arma === 'arco';
    if (mao && !frente) { c.save(); c.translate(fx, fy); mao(a2); c.restore(); }
    c.save(); c.rotate(a2); extras('ante' + lado, 'atras'); c.restore(); if (VE('ante' + lado)) bonPeca(c, D, 'antebraco', a2, e2, escura); c.save(); c.rotate(a2); extras('ante' + lado, 'frente'); c.restore();
    c.save(); c.translate(-ex - ja.x, -ey - ja.y); if (VE('braco' + lado)) bonPeca(c, D, 'braco', a1, e1, escura); c.rotate(a1); extras('braco' + lado, 'frente'); c.restore(); // braço por cima da dobra do cotovelo
    if (frente) { c.save(); c.translate(fx, fy); mao(a2); c.restore(); }
    c.restore(); };
  const comArma = (k, nome, ang) => { const ja = J(k); c.save(); c.translate(ja.x, ja.y); marca(k, 0, 0); c.scale(ja.s, ja.s); c.save(); c.rotate(ang + ja.r); extras(k, 'atras'); c.restore(); if (VE(k)) bonArma(c, D, nome, ang + ja.r, P, o); c.rotate(ang + ja.r); extras(k, 'frente'); c.restore(); };
  const arcoAt = arma === 'arco' && P.golpe != null;
  const maoArma = () => comArma('arma', arma, P.arma);
  const maoAdaga2 = arma === 'adaga' && o.anim !== 'minerar' ? (() => comArma('arma2', 'adaga', P.arma2 != null ? P.arma2 : P.arma)) : null;
  const jcab = J('cabeca'), cabX = pescoco[0] + (D.cabDx || 0) + jcab.x, cabY = pescoco[1] + (D.cabDy != null ? D.cabDy : -12) + jcab.y;
  const H = D.cabeca;
  // capa, cabelo de trás e aljava atrás de tudo
  corpo(() => { const jt = J('tronco'); c.save(); c.translate(hx + jt.x, hy + jt.y); c.rotate(jt.r); extras('tronco', 'fundo'); c.restore(); });
  if (D.capa && VE('capa')) corpo(() => { const K = D.capa, j = J('capa'); c.save(); c.translate(pescoco[0] + (K.dx || -40) + j.x, pescoco[1] + (K.dy || 30) + j.y); marca('capa', 0, 0); c.rotate(P.capa * 0.5 + j.r); c.transform(1, 0, -P.capa * 0.5, 1, 0, 0); solta('capa', 0, 0, K.A, 0, (K.s || 1) * j.s, true); c.restore(); });
  if (D.cabeloTras && VE('cabeloTras')) corpo(() => { const K = D.cabeloTras, j = J('cabeloTras'); c.save(); c.translate(cabX, cabY); c.rotate(P.cab + jcab.r); c.scale(jcab.s, jcab.s); c.translate(K.onde[0] - H.A[0] + j.x, K.onde[1] - H.A[1] + j.y); marca('cabeloTras', 0, 0); c.rotate(P.capa * 0.3 + Math.sin(t * 1.7) * 0.03 + j.r); solta('cabeloTras', 0, 0, K.A, 0, (K.s || 1) * j.s); c.restore(); });
  if (D.costas && VE('costas')) corpo(() => { const K = D.costas, j = J('costas'); c.save(); c.translate(pescoco[0] + K.onde[0] + j.x, pescoco[1] + K.onde[1] + j.y); marca('costas', 0, 0); solta(K.img, 0, 0, K.A, (K.rot || 0) + j.r, (K.s || 1) * j.s, true); c.restore(); });
  corpo(() => { if (!arcoAt) braco(oT, P.braT, P.antT, true, maoAdaga2, 'T'); });
  if (o.anim !== 'montado') perna(hx + (D.pernaT || -34), P.coxaT, P.canT, true, 'T');
  perna(hx + (D.pernaF || 26), P.coxaF, P.canF, false, 'F');
  const cab = () => { c.save(); c.translate(cabX, cabY); marca('cabeca', 0, 0); c.rotate(P.cab + jcab.r + (P.golpe != null ? -P.incl * 0.6 : 0)); c.scale(jcab.s, jcab.s);
    const pisca = !o.semPiscar && (t * 0.7) % 4 < 0.12; noOsso('cabeca', () => VE('cabeca') && bonPeca(c, D, 'cabeca', 0, 1, false, P.grito ? 'cabeca_grito' : pisca ? 'cabeca_piscando' : null)); c.restore(); };
  corpo(() => {
    const jt = J('tronco'); c.save(); c.translate(hx + jt.x, hy + jt.y); marca('tronco', 0, 0); c.rotate(jt.r); c.scale(jt.s, jt.s); noOsso('tronco', () => VE('tronco') && bonPeca(c, D, 'tronco', 0, 1)); c.restore();
    if (D.saia && VE('saia')) { const K = D.saia, j = J('saia'); c.save(); c.translate(hx + (K.dx || 0) + j.x, hy + (K.dy || -40) + j.y); marca('saia', 0, 0); solta('saia', 0, 0, K.A, j.r, (K.s || 1) * j.s); c.restore(); }
    if (arcoAt) { braco(oT, P.braT, P.antT, false, null, 'T'); _bonMaoT = maoPuxa; }
    bonRastro(c, oF[0], oF[1], P, arma);
    braco(oF, P.braF, P.antF, false, maoArma, 'F');
    if (D.ombreiraF && VE('ombreira')) { const K = D.ombreiraF, j = J('ombreira'), jb = J('bracoF'); c.save(); c.translate(oF[0] + (K.dx || 0) + jb.x + j.x, oF[1] + (K.dy || 0) + jb.y + j.y); marca('ombreira', 0, 0); solta(K.img, 0, 0, K.A, (K.rot || 0) + P.braF * 0.25 + j.r, (K.s || 1) * j.s); c.restore(); }
    cab(); // cabeça por cima da ombreira e do braço: nada cobre o rosto
  });
  c.restore();
}

/* ---------- encaixe fino das peças Sylvari (pescoço na gola, braços nas cavas da armadura) ---------- */
Object.assign(BONECO_DEF.e_cavm, { pescoco: [105, 18], ombroT: [25, 105], ombroF: [180, 95], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_tecm, { pescoco: [130, 18], ombroT: [38, 95], ombroF: [190, 95], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_lamm, { pescoco: [150, 22], ombroT: [25, 105], ombroF: [190, 100], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_patm, { pescoco: [140, 18], ombroT: [35, 178], ombroF: [205, 100], mangaT: true, semOmbreira: true });
Object.assign(BONECO_DEF.e_cavf, { pescoco: [105, 18], ombroT: [30, 95], ombroF: [185, 95], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_tecf, { pescoco: [130, 18], ombroT: [25, 95], ombroF: [195, 95], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_lamf, { pescoco: [140, 20], ombroT: [30, 100], ombroF: [195, 100], mangaT: false, semOmbreira: true });
Object.assign(BONECO_DEF.e_patf, { pescoco: [140, 18], ombroT: [35, 152], ombroF: [200, 100], mangaT: true, semOmbreira: true });
for (const k of Object.keys(BONECO_DEF)) if (k.startsWith('e_')) { const D = BONECO_DEF[k], H = D.cabeca; H.A = [H.A[0] - 30, H.A[1] - 30]; if (D.armas.adaga) D.armas.adaga.flip = true; }
BONECO_DEF.e_tecf.cabeca.A[1] -= 16; BONECO_DEF.e_tecm.cabeca.A[1] -= 6;
/* ---------- braço esquerdo próprio (arte separada) ---------- */
const BONECO_ESQ_PTS = {"lam": {"S": [250, 320], "E": [235, 810], "F": [680, 1200], "L": 490.2295380737477}, "cav": {"S": [420, 330], "E": [320, 850], "F": [770, 1180], "L": 529.5280917949491}, "pat": {"S": [300, 360], "E": [275, 800], "F": [470, 1290], "L": 440.70965498840616}, "patf": {"S": [330, 380], "E": [305, 840], "F": [560, 1240], "L": 460.6788469204984}, "tec": {"S": [115, 70], "E": [255, 190], "F": [545, 220], "L": 184.39088914585776}};
const BONECO_ESQ = {"lam": "lam", "lamf": "lam", "cav": "cav", "cavf": "cav", "pat": "pat", "patf": "patf", "tec": "tec", "tecf": "tec"};
for (const [def, n] of Object.entries(BONECO_ESQ)) { const D = BONECO_DEF[def], Q = BONECO_ESQ_PTS[n]; if (!D) continue;
  const hyp = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const alvo = bonComprimento(D.braco) + bonComprimento(D.antebraco), k = alvo / (hyp(Q.S, Q.E) + hyp(Q.E, Q.F)) * (def.endsWith('f') ? 0.95 : 1.05);
  D.bracoE = { img: 'bracoE', A: Q.S, B: Q.E, s: k }; D.bracoInt = { img: 'bracoInt', S: Q.S, F: Q.F, s: k }; D.antebracoE = { img: 'antebracoE', A: Q.E, B: Q.F, furo: Q.F, furoR: 0, s: k }; }

// Sylvari: o mesmo braço da folha serve para os dois lados
for (const d of Object.keys(BONECO_DEF)) if (d.startsWith('e_')) { const D = BONECO_DEF[d]; D.bracoE = Object.assign({}, D.braco, { img: 'bracoE' }); D.antebracoE = Object.assign({}, D.antebraco, { img: 'antebracoE' }); }

/* ---------- integração com o jogo ---------- */
const BONECO_PECAS = ['cabeca', 'cabeca_grito', 'cabeca_piscando', 'faixa', 'tronco', 'saia', 'capa', 'braco', 'antebraco', 'coxa', 'canela', 'ombroF', 'ombroT', 'espada', 'adaga', 'cajado', 'arco', 'machado'];
// qual folha de peças usa cada classe/raça/gênero (as outras continuam com a arte antiga até chegarem as folhas)
const BONECO_MAPA = { cavaleiro_humano_m: 'h_cavm', arcanista_humano_m: 'h_tecm', ronin_humano_m: 'h_lamm', cacador_humano_m: 'h_patm', cavaleiro_humano_f: 'h_cavf', arcanista_humano_f: 'h_tecf', ronin_humano_f: 'h_lamf', cacador_humano_f: 'h_patf', cavaleiro_elfo_m: 'e_cavm', cavaleiro_elfo_f: 'e_cavf', arcanista_elfo_m: 'e_tecm', arcanista_elfo_f: 'e_tecf', ronin_elfo_m: 'e_lamm', ronin_elfo_f: 'e_lamf', cacador_elfo_m: 'e_patm', cacador_elfo_f: 'e_patf', cavaleiro_eclipsado_m: 'c_cavm', cavaleiro_eclipsado_f: 'c_cavf', ronin_eclipsado_m: 'c_lamm', ronin_eclipsado_f: 'c_lamf', cacador_eclipsado_m: 'c_patm', arcanista_eclipsado_m: 'c_tecm', arcanista_eclipsado_f: 'c_tecf', cacador_eclipsado_f: 'c_patf' };
function bonecoDe(classe, raca, gen) { return BONECO_MAPA[`${classe}_${raca || 'humano'}_${gen === 'm' ? 'm' : 'f'}`] || null; }
function bonLista(D) { if (D.v3) return ['cabeca', 'cabeca_grito', 'cabeca_piscando', 'tronco', 'braco', 'antebraco', 'coxa', 'canela', 'ombroF'].concat(D.capa ? ['capa'] : [], D.saia ? ['saia'] : [], D.cabeloTras ? ['cabeloTras'] : [], D.costas ? [D.costas.img] : [], Object.values(D.armas).map(w => w.img)); const l = (D.bracoInt ? ['bracoInt'] : []).concat(D.bracoE ? [D.bracoE.img || 'bracoE', D.antebracoE.img || 'antebracoE'] : []).concat(BONECO_PECAS.slice(0, 13)).filter(n => n !== 'faixa' || D.faixa).concat(D.cabeloTras ? ['cabeloTras'] : []).concat(Object.values(D.armas).map(w => w.img)); if (D.costas) l.push(D.costas.img); if (D.flecha) l.push(D.flecha.img); return l; }
function bonPronto(def) { const D = BONECO_DEF[def]; return bonLista(D).every(n => bonOk(bonImg(D.pasta + n + '.png'))); }
function bonPrecarregar() { for (const d of new Set(Object.values(BONECO_MAPA))) for (const n of bonLista(BONECO_DEF[d])) bonImg(BONECO_DEF[d].pasta + n + '.png'); }
const BONECO_ALTURA = 850; // altura do boneco em px da folha (pés ao topo do cabelo)
const BONECO_TIPO = { espada: 'espada', lanca: 'espada', machado: 'machado', katana: 'adaga', adagas: 'adaga', cajado: 'cajado', arco: 'arco' };

