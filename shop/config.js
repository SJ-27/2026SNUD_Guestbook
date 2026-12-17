window.SHOP = {
  SUPABASE: { url: "https://nmxooktyztwqqgaetvgf.supabase.co", anonKey: "sb_publishable_Dwzi0gTglewyXAYMNzG4rA_sghCmn9p" },

  TITLE: "SNUD 2026 《무주소 無住所》 굿즈",
  DEADLINE: "2026-12-31T23:59:59+09:00",
  BANK: { bank: "신한", number: "110-644-512662", holder: "신지호" },

  SHIP: { small: 2000, smallName: "준등기", big: 4000, bigName: "택배" },

  PICKUP: null,

  SELLER: "SNU DESIGN WEEK 2026 졸업전시준비위원회",
  CONTACT: { label: "인스타그램 @snudesignweek", url: "https://www.instagram.com/snudesignweek/" },

  REFUND: [
    "소량 제작한 굿즈로, 단순 변심에 따른 교환·환불은 어렵습니다.",
    "받으신 상품이 파손되었거나 주문과 다른 상품이 온 경우, 수령 후 7일 이내에 문의해주시면 교환 또는 환불해드립니다."
  ],

  PRIVACY: "이름, 전화번호, 주소는 주문 확인과 배송에만 사용하며, 배송이 끝나면 파기합니다. 할인 확인용으로 첨부하신 링크와 이미지도 할인 확인에만 사용하고 함께 파기합니다.",

  DISCLOSE: "게시물 첫 부분에 '굿즈 할인혜택 제공'이라고 함께 적어주세요.",

  DISCOUNTS: [
    { id: "insta", label: "인스타그램 이벤트 참여", rate: 10, proof: true },
    { id: "review", label: "SNS에 전시 관람 후기 남기기", rate: 20, proof: true },
    { id: "exhibitor", label: "전시자 직접 구매", rate: 20 }
  ],

  NOTES: [
    "온라인 주문은 12월 31일까지 가능합니다.",
    "확인이 필요한 사항이 생기면 남겨주신 전화번호로 문자를 드릴 수 있습니다.",
    "1월 1일~1월 10일에 주문 내역과 입금을 확인하고, 1월 20일에 일괄 배송할 예정입니다.",
    "꼭 입금을 마치신 뒤에 주문하기를 눌러주세요."
  ],

  ITEMS: [
    { id: "book", name: "도록", price: 30000, big: true, featured: true, images: ["../img/goods/book1.jpg", "../img/goods/book2.jpg", "../img/goods/book3.jpg"],
      spec: "판형 188×257mm | 사철제본 | 페이지 도합 300p 내외\n표지: 회백색 하드+실크스크린 1도(백색), 유광 먹박+슬리브",
      desc: "이번 SNU DESIGN WEEK 2026 도록은 올해 전시 아이덴티티 '무주소 無住所'를 적극 활용하여 제작되었습니다. 도록에는 36인의 졸업 전시자들이 정성스레 만들어낸 작품들을 수록할 예정입니다.\n시각디자인 전공 졸업전시 수업 '브랜드 디자인 프로젝트', '그래픽 디자인 프로젝트', '미디어 디자인 프로젝트', 'UI/UX 디자인 프로젝트' 4가지 분야 및 산업디자인 전공 졸업전시 수업 '공간 디자인 프로젝트', '리빙 디자인 프로젝트', '제품 인터랙션 디자인 프로젝트', '모빌리티 디자인 프로젝트' 4가지 분야, 총 8가지 분야의 작업 소개를 담고 있습니다." },
    { id: "sticker", name: "스티커", price: 2500, images: ["../img/goods/sticker1.jpg", "../img/goods/sticker2.jpg"],
      spec: "리무버블 고투명 PET지 | 80×145mm | 투명 폴리백 포장",
      desc: "SNUD 2026 《무주소 無住所》의 그래픽 아이덴티티를 담은 투명 스티커입니다.\n고투명 PET 소재를 사용해 스티커를 붙이는 배경이 그대로 비치도록 제작했습니다. 정해진 하나의 배경을 갖지 않고, 어디에 붙이느냐에 따라 뒤의 환경과 함께 서로 다른 모습으로 보이는 《무주소 無住所》의 개념을 담고 있습니다.\n리무버블 점착 방식으로 쉽게 붙였다 떼어낼 수 있습니다." },
    { id: "bmset", name: "책갈피 3종 세트", price: 5500, browse: "bookmark", images: ["../img/goods/bookmark1.jpg", "img/bm_env.jpg"],
      spec: "A. 디지털 인쇄 · 스코딕스 후가공 | 50×70mm\nB. 디지털 인쇄 · 트레이싱지에 화이트 UV 인쇄 | 80×90mm\nC. 먹지에 화이트 UV 인쇄 | 50×150mm\n봉투: 트레이싱지에 화이트 UV 인쇄 | 100×170mm",
      desc: "SNUD 2026 《무주소 無住所》의 그래픽 아이덴티티를 담은 책갈피 3종 세트입니다.\n구멍 사이로, 투명한 종이 너머로 비치는 글자들이 그래픽의 일부가 됩니다. 주소 없이 뻗어 나가는 생각과 의미 속에서 잠시 멈춰 선 자리에 남기는 표식으로 제작했습니다.\n서문이 적힌 트레이싱지 봉투에 담아 제공합니다." },
    { id: "bmA", name: "책갈피 단품 A", price: 2500, parent: "bmset", thumb: "img/bm_a.jpg", short: "스코딕스 후가공 · 50×70mm" },
    { id: "bmB", name: "책갈피 단품 B", price: 2500, parent: "bmset", thumb: "img/bm_b.jpg", short: "트레이싱지 화이트 UV · 80×90mm" },
    { id: "bmC", name: "책갈피 단품 C", price: 2500, parent: "bmset", thumb: "img/bm_c.jpg", short: "먹지 화이트 UV · 50×150mm" },
    { id: "keycap", name: "키캡 키링", price: 7500, images: ["../img/goods/keycap1.jpg", "../img/goods/keycap2.jpg", "img/keycap3.jpg"],
      spec: "3구 키캡 키링, 키캡 6종 | 60×18×28mm | PVC 박스 포장",
      desc: "SNUD 2026 《무주소 無住所》의 제목을 활용한 키캡 키링입니다.\n키캡 6종을 3구 키링에 자유롭게 배치하여 활용할 수 있습니다.\n한 곳에 얽매이지 않고 이곳저곳 좌표를 찍으며 영역을 넓혀가는 무주소의 의미를 담았습니다." },
    { id: "bag", name: "에코백", price: 21000, big: true, images: ["../img/goods/bag1.jpg", "../img/goods/bag2.jpg", "../img/goods/bag3.jpg"],
      spec: "10수 트윌 원단 | 490×350×100mm(가로×세로×바닥폭), 끈높이 270mm | 양면 디지털 인쇄 | OPP 포장",
      desc: "SNUD 2026 《무주소 無住所》의 그래픽 아이덴티티와 시그니처를 담은 에코백입니다.\n앞면에는 한 점에서 뻗어 나가는 선으로 구성된 전시 그래픽을, 뒷면에는 무주소 시그니처와 전시 영문 정보를 배치했습니다.\n가로 49cm의 넉넉한 크기로 서류나 16인치 노트북까지 수납할 수 있습니다. 10cm의 바닥폭과 안주머니를 갖추어 부피가 있는 짐도 여유롭게 담을 수 있습니다.",
      notes: ["원단 특성상 미세한 오염이나 올 풀림이 있을 수 있습니다.", "수작업 제작 과정 특성상 0.5~1cm 내외의 사이즈 오차가 발생할 수 있습니다.", "모니터 환경에 따라 실제 색상과 차이가 있을 수 있습니다."] },
    { id: "set", name: "올인원 세트", price: 33000, big: true, images: ["../img/goods/set1.jpg"],
      spec: "",
      desc: "" }
  ],

  BROWSE: ["book", "sticker", "bmset", "keycap", "bag"]
};
