/* ============================================================
   Xúc Xắc Yêu Thương — icons, board data, card decks
   ============================================================ */
(function () {
  'use strict';

  const ICONS = {
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    heartFilled: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" fill="currentColor" stroke="none"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9.5Z"/><path d="M12 17.4s-2.7-1.6-2.7-3.3a1.45 1.45 0 0 1 2.7-.6 1.45 1.45 0 0 1 2.7.6c0 1.7-2.7 3.3-2.7 3.3Z" fill="currentColor" stroke="none"/>',
    bolt: '<path d="M12 2.8 14 8l5.2 2-5.2 2-2 5.2L10 12 4.8 10 10 8l2-5.2Z"/><path d="M19 15.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" fill="currentColor" stroke="none"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M12 18.4s-2.8-1.6-2.8-3.4a1.5 1.5 0 0 1 2.8-.6 1.5 1.5 0 0 1 2.8.6c0 1.8-2.8 3.4-2.8 3.4Z" fill="currentColor" stroke="none"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3.5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/><path d="M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5M12 8s1.5-5 4-5a2.5 2.5 0 0 1 0 5"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z"/><path d="M12 12.2s-2.4-1.35-2.4-2.85a1.28 1.28 0 0 1 2.4-.55 1.28 1.28 0 0 1 2.4.55c0 1.5-2.4 2.85-2.4 2.85Z" fill="currentColor" stroke="none"/>',
    hug: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1L12 2Z"/>',
    book: '<path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11a2 2 0 0 1 2 2v17a1.8 1.8 0 0 0-1.8-1.8H4.5A2.5 2.5 0 0 1 2 16.7V4.5Z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13a2 2 0 0 0-2 2v17a1.8 1.8 0 0 1 1.8-1.8h6.7a2.5 2.5 0 0 0 2.5-2.5V4.5Z"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/>',
    volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.4L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.4L3 16M3 21v-5h5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.2" cy="8.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.8" cy="8.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.2" cy="15.8" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.8" cy="15.8" r="1.15" fill="currentColor" stroke="none"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3.5 2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z" fill="currentColor" stroke="none"/>',
    giftSmall: '<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>'
  };

  window.GAME_DATA = {
    ICONS: ICONS,
    CATS: {
      start: { name: 'Về Nhà', upper: 'VỀ NHÀ', captionLong: 'Khởi hành', captionShort: 'Bắt đầu', points: 0, ptsLabel: '+1♥', color: '#6c2235', tint: '#f8e9d2', ink: '#fff6e8', lightBand: false, icon: 'home', actor: 'choice' },
      dare: { name: 'Thử Thách', upper: 'THỬ THÁCH', captionLong: 'Người ấy làm', captionShort: 'Người ấy', points: 3, ptsLabel: '3♥', color: '#b23e4c', tint: '#fae3e1', ink: '#fff8f5', lightBand: false, icon: 'bolt', actor: 'partner' },
      self: { name: 'Tự Thương', upper: 'TỰ THƯƠNG', captionLong: 'Bạn tự làm', captionShort: 'Tự làm', points: 2, ptsLabel: '2♥', color: '#47735f', tint: '#e2eee7', ink: '#f7fbf8', lightBand: false, icon: 'leaf', actor: 'self' },
      date: { name: 'Hẹn Hò', upper: 'HẸN HÒ', captionLong: 'Cả hai cùng làm', captionShort: 'Cả hai', points: 3, ptsLabel: '3♥', color: '#d3922c', tint: '#faeccd', ink: '#301d05', lightBand: true, icon: 'calendar', actor: 'both' },
      memory: { name: 'Kỷ Niệm', upper: 'KỶ NIỆM', captionLong: 'Cả hai cùng kể', captionShort: 'Kể nhé', points: 2, ptsLabel: '2♥', color: '#3f6d89', tint: '#e3eef5', ink: '#f6fbfe', lightBand: false, icon: 'camera', actor: 'both' },
      chance: { name: 'Cơ Hội', upper: 'CƠ HỘI', captionLong: 'Lá bài may mắn', captionShort: 'May mắn', points: 2, ptsLabel: '?', color: '#74477b', tint: '#efe3f0', ink: '#fbf5fc', lightBand: false, icon: 'gift', actor: 'choice' },
      sweet: { name: 'Lời Ngọt', upper: 'LỜI NGỌT', captionLong: 'Bạn nói lời ngọt', captionShort: 'Nói ngọt', points: 1, ptsLabel: '1♥', color: '#a65470', tint: '#f8e7ed', ink: '#fff8fa', lightBand: false, icon: 'message', actor: 'self' },
      hug: { name: 'Góc Ôm', upper: 'GÓC ÔM', captionLong: 'Cả hai cùng ôm', captionShort: 'Ôm nhé', points: 2, ptsLabel: '2♥', color: '#ad375f', tint: '#f9e0e9', ink: '#fff6f9', lightBand: false, icon: 'hug', actor: 'both' },
      wish: { name: 'Điều Ước', upper: 'ĐIỀU ƯỚC', captionLong: 'Chọn 1 trong 2', captionShort: 'Chọn 1', points: 0, ptsLabel: '?', color: '#e0b35e', tint: '#fbf0d6', ink: '#3a2306', lightBand: true, icon: 'star', actor: 'choice' }
    },
    /* 20 tiles, clockwise on a 6x6 board, starting top-left */
    TILES: [
      { type: 'start', corner: true, row: 1, col: 1 },
      { type: 'dare', row: 1, col: 2 },
      { type: 'self', row: 1, col: 3 },
      { type: 'date', row: 1, col: 4 },
      { type: 'chance', row: 1, col: 5 },
      { type: 'hug', corner: true, row: 1, col: 6 },
      { type: 'memory', row: 2, col: 6 },
      { type: 'dare', row: 3, col: 6 },
      { type: 'sweet', row: 4, col: 6 },
      { type: 'self', row: 5, col: 6 },
      { type: 'wish', corner: true, row: 6, col: 6 },
      { type: 'chance', row: 6, col: 5 },
      { type: 'date', row: 6, col: 4 },
      { type: 'dare', row: 6, col: 3 },
      { type: 'self', row: 6, col: 2 },
      { type: 'hug', corner: true, row: 6, col: 1 },
      { type: 'memory', row: 5, col: 1 },
      { type: 'date', row: 4, col: 1 },
      { type: 'sweet', row: 3, col: 1 },
      { type: 'chance', row: 2, col: 1 }
    ],
    /* Placeholders: {self} = người đang đi, {other} = đối phương */
    DECKS: {
      dare: [
        '{other} phải nhìn thẳng vào mắt {self} và nói 3 điều thích nhất ở {self} — không được cười.',
        '{other} phải kể lại lần đầu tiên để ý đến {self} mà không được dùng từ “thích” hay “yêu”.',
        '{other} phải hát một câu trong bài hát hai người từng nghe cùng nhau, dù có lạc giọng.',
        '{other} phải ôm {self} từ phía sau trong 15 giây và thì thầm một lời cảm ơn.',
        '{other} phải bắt chước giọng {self} khi gọi món ăn yêu thích — trong 20 giây.',
        '{other} phải khen {self} 5 câu liên tiếp, mỗi câu phải khác nhau và thật lòng.',
        '{other} phải nhảy một điệu ngẫu hứng trong 20 giây để {self} làm khán giả.',
        '{other} phải kể một bí mật nhỏ mà {self} chưa từng nghe.',
        '{other} phải massage vai cho {self} trong 30 giây.',
        '{other} phải vẽ chân dung {self} bằng một nét bút liền mạch trong 20 giây, rồi ký tên tặng {self}.',
        '{other} phải gửi cho {self} một tin nhắn thoại dài 10 giây thật ngọt ngào, ngay trước mặt {self}.',
        '{other} phải chọn một món đồ trong phòng và kể vì sao nó làm {other} nhớ đến {self}.',
        '{other} phải nói lời cảm ơn {self} về một điều nhỏ nhặt {self} đã làm hôm nay, kèm một cái ôm.',
        '{other} phải đặt tay lên tim mình và kể một điều {other} muốn làm cùng {self} trong tháng tới.'
      ],
      self: [
        'Nói to 3 điều bạn biết ơn về bản thân hôm nay, trước mặt {other}.',
        'Kể một điều bạn từng thấy tự hào về mình mà ít khi kể cho {other}.',
        'Hít thật sâu, thả lỏng vai và kể một thói quen nhỏ bạn muốn chăm mình tốt hơn từ tuần này.',
        'Tự khen mình 3 câu thật lòng — không được dùng từ “may mắn” hay “bình thường”.',
        'Chọn một việc bạn đã trì hoãn vì mệt và hứa với {other} sẽ cho bản thân nghỉ ngơi đúng cách.',
        'Viết lên giấy hoặc ghi chú điện thoại một lời nhắn yêu thương gửi chính mình, rồi đọc to cho {other} nghe.',
        'Kể một điều bạn muốn {other} ghi nhận ở mình nhiều hơn, nói bằng giọng thật dịu dàng.',
        'Đứng lên vươn vai 3 lần thật sảng khoái và tuyên bố một điều bạn sẽ không ép mình nữa.',
        'Nói một câu xin lỗi bản thân vì đã khắt khe, rồi thay bằng một câu động viên thật ấm áp.',
        'Chia sẻ một ước mơ nhỏ bạn chưa dám nói với ai — từ hôm nay, {other} sẽ là người biết.',
        'Nhắm mắt 10 giây, nghĩ về phiên bản vui vẻ nhất của mình và kể cho {other} nghe bạn thấy gì.',
        'Chọn một món ăn hoặc thức uống làm bạn vui và rủ {other} cùng thưởng thức ngay hôm nay.',
        'Nói “mình xứng đáng được yêu thương” ba lần, càng lúc càng to hơn nhé.',
        'Kể một điều nhỏ bé khiến bạn thấy mình dễ thương — và để {other} xác nhận điều đó.'
      ],
      date: [
        'Hai bạn nhìn nhau 20 giây không nói gì, chỉ được cười bằng mắt.',
        'Cùng nghĩ ra tên cho một chuyến đi tiếp theo và mô tả nó trong 30 giây.',
        'Hai bạn cùng chọn một bài hát làm nhạc nền cho mối quan hệ này — và hát theo điệp khúc.',
        'Cùng lên kế hoạch cho một buổi hẹn hò “không điện thoại” trong tuần này: làm gì, mấy giờ, ở đâu?',
        'Hai bạn nắm tay nhau và mỗi người kể một điều muốn làm cho người kia trong 7 ngày tới.',
        'Cùng chọn một món ăn mới để thử trong lần đi chợ tới, và giao nhau người nấu.',
        'Hai bạn cùng tạo một cái ôm 10 giây thật chặt, rồi mỗi người nói một từ mô tả cảm giác lúc này.',
        'Cùng đóng vai đang hẹn hò lần đầu: mỗi người có 20 giây để “làm quen” lại với đối phương.',
        'Hai bạn cùng chọn một bộ phim hoặc một tập phim để xem tối nay — chốt luôn, không đổi ý.',
        'Cùng vẽ một ngôi nhà mơ ước trong 60 giây, mỗi người thêm một chi tiết.',
        'Hai bạn thay phiên kể một kỷ niệm vui, mỗi người 20 giây, không được trùng nhau.',
        'Cùng tạo dáng chụp một tấm ảnh thật “ngố” và đặt làm ảnh đại diện nhóm chat trong 24 giờ.',
        'Hai bạn thì thầm cho nhau một lời hẹn hò ngọt ngào, cách nhau đúng 3 bước chân.',
        'Cùng nghĩ ra một “nghi thức” nhỏ mỗi tối cho hai người, ví dụ: một câu hỏi trước khi ngủ.'
      ],
      memory: [
        'Cả hai lần lượt kể kỷ niệm về lần đầu nấu ăn cho nhau — ai nhớ chi tiết hơn thì thắng một tràng pháo tay.',
        'Mỗi người kể một khoảnh khắc khiến mình biết đối phương là “đúng người”.',
        'Hai bạn cùng nhớ lại một chuyến đi đáng nhớ: kể tên món ăn, một âm thanh và một cảm xúc.',
        'Mỗi người chia sẻ một thói quen của đối phương mà mình thầm thấy dễ thương.',
        'Cùng kể về một lần cãi nhau nhưng sau đó hiểu nhau hơn — chỉ kể phần “sau đó” thật đẹp.',
        'Mỗi người nói ra một câu đối phương từng nói mà mình vẫn nhớ đến tận bây giờ.',
        'Hai bạn cùng chọn một bức ảnh trong điện thoại có cả hai và kể câu chuyện phía sau nó.',
        'Mỗi người kể một điều mình đã học được từ đối phương kể từ khi ở bên nhau.',
        'Cùng nhớ lại lần đầu tiên hai người đi ăn cùng nhau: gọi món gì, ngồi ở đâu, nói chuyện gì?',
        'Mỗi người kể một lần đối phương làm mình bất ngờ theo cách tích cực.',
        'Hai bạn đổi vai: mỗi người đóng vai người kia và kể lại một ngày bình thường của đối phương trong 20 giây.',
        'Cùng kể về một bài hát gắn với hai người — và vì sao mỗi khi nghe lại thấy nhớ.'
      ],
      sweet: [
        'Gửi {other} một lời khen thật cụ thể về điều bạn thích ở con người {other}.',
        'Nói với {other} một điều nhỏ {other} làm mỗi ngày mà bạn thầm biết ơn.',
        'Kể cho {other} nghe điều đầu tiên bạn nhớ về ngày hai người gặp nhau.',
        'Nói “cảm ơn {other} vì đã ở đây” — kèm một cái nắm tay thật chặt.',
        'Nói với {other} rằng {other} là chốn bình yên của bạn, theo cách riêng của bạn.',
        'Chọn một đặc điểm ở {other} mà bạn mong hai đứa sẽ cùng nhau giữ mãi.',
        'Khen {other} bằng đúng 3 từ — thật lòng, không đùa.',
        'Nói với {other} một điều bạn đang mong chờ ở hai người trong tuần này.',
        'Cảm ơn {other} vì một lần {other} đã nhường bạn — dù chỉ là chuyện rất nhỏ.',
        'Nói với {other}: “Ở cạnh {other}, mình thấy mình được là chính mình.”',
        'Chỉ vào một món đồ của {other} và kể vì sao bạn thích nó trên người {other}.',
        'Hỏi {other} một câu bạn chưa từng hỏi, rồi lắng nghe câu trả lời thật chăm chú.'
      ],
      hug: [
        'Ôm nhau 10 giây — hít một hơi thật sâu, thở ra thật chậm.',
        'Một cái ôm thật chặt, rồi mỗi người nói một điều mình muốn được ôm nhiều hơn.',
        'Ôm nhau và cùng đếm ngược từ 5 về 1, thật chậm thôi.',
        'Ôm nhau theo kiểu “gấu túi”: một người kiễng chân, một người đỡ lấy — đổi vai nhé!',
        'Ôm nhau 15 giây và mỗi người kể một điều vui trong ngày.',
        'Một cái ôm “sạc pin”: tưởng tượng đang truyền hết yêu thương cho nhau, rồi mới buông ra nhé.',
        'Ôm nhau và nói cùng lúc: “Cảm ơn vì đã là người của mình.”',
        'Ôm nhau, rồi mỗi người thì thầm một lời hứa nhỏ cho ngày mai.'
      ]
    }
  };
})();
