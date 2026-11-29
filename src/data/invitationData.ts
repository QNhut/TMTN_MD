export type RecipientGroupKey = 'default' | 'ban' | 'anh' | 'chi' | 'em' | 'moinguoi';

export interface LetterCopy {
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface PlaceholderSlot {
  /**
   * Để chèn ảnh thật sau này, thay `null` bằng đường dẫn ảnh (ví dụ: '/assets/portrait.jpg').
   * Mặc định là `null` để giữ nguyên khung trắng placeholder theo yêu cầu.
   */
  imageUrl: string | null;
  alt: string;
  desktopLabel: string;
  desktopSizeHint: string;
  mobileLabel: string;
  mobileSizeHint: string;
  positionNote: string;
}

export const INVITATION_DATA = {
  concept: 'A Little Note Under The Stars',
  conceptSubtitleVi: 'Cuộc gọi từ bầu trời sao',
  brandMark: 'Mộng Diễm',
  envelope: {
    eyebrow: 'A Little Invitation For You',
    subtitle: 'Nguyễn Thị Mộng Diễm · 08.12.2026',
    openButtonLabel: 'Mở thiệp',
    skipHint: 'Chạm vào màn hình để bỏ qua hiệu ứng',
    monogram: 'MD',
  },
  hero: {
    kicker: 'A LITTLE NOTE UNDER THE STARS',
    invitationLabel: 'THIỆP MỜI',
    title: 'Tốt nghiệp',
    fullInvitationHeading: 'THIỆP MỜI TỐT NGHIỆP',
    graduateName: 'Nguyễn Thị Mộng Diễm',
    timeLabel: '10:30 · Thứ Ba',
    dateLabel: '08 tháng 12, 2026',
    fullDateTimeText: '10:30 – Thứ Ba, ngày 08 tháng 12 năm 2026.',
    ctaLabel: 'Khám phá thiệp mời',
    tagline: '“Một cột mốc khép lại, một bầu trời mới mở ra.”',
  },
  placeholders: {
    portrait: {
      imageUrl: '/assets/aistudio/175780_H006_______H002-18________aac72fef.jpg',
      alt: 'Nguyễn Thị Mộng Diễm cầm điện thoại cổ điển dưới bầu trời sao cùng bó hoa ly hồng',
      desktopLabel: 'KHUNG ẢNH CHÂN DUNG 3:2',
      desktopSizeHint: 'Kích thước khuyến nghị: 1200 × 800 px (Tỷ lệ 3:2)',
      mobileLabel: 'KHUNG ẢNH CHÂN DUNG 4:5',
      mobileSizeHint: 'Kích thước khuyến nghị: 800 × 1000 px (Tỷ lệ 4:5)',
      positionNote: 'Cuộc gọi từ bầu trời sao · 08.12.2026',
    } satisfies PlaceholderSlot,
    map: {
      imageUrl: '/assets/map-hoa-binh.jpg',
      alt: 'Bản đồ vị trí Nhà hát Hòa Bình, 240 đường 3 Tháng 2, TP. Hồ Chí Minh',
      desktopLabel: 'KHUNG BẢN ĐỒ / VỊ TRÍ',
      desktopSizeHint: 'Kích thước khuyến nghị: 800 × 450 px (Tỷ lệ 16:9)',
      mobileLabel: 'KHUNG BẢN ĐỒ / VỊ TRÍ',
      mobileSizeHint: 'Kích thước khuyến nghị: 800 × 450 px (Tỷ lệ 16:9)',
      positionNote: 'Vị trí: Bản đồ Nhà hát Hòa Bình · Thay ảnh bản đồ tại đây',
    } satisfies PlaceholderSlot,
  },
  gallery: {
    eyebrow: 'KHOẢNH KHẮC THANH XUÂN',
    heading: 'Những khung hình dưới bầu trời sao',
    subtitle:
      'Mỗi bức ảnh là một lát cắt nhỏ của những năm tháng đại học — nơi có hoa ly hồng, ánh đèn flash dịu dàng và niềm vui trưởng thành.',
    lightboxHint: 'Chạm vào từng bức ảnh để xem trọn vẹn khung hình',
    photos: [
      {
        id: 'call-under-stars',
        src: '/assets/aistudio/175780_H006_______H002-18________aac72fef.jpg',
        alt: 'Nguyễn Thị Mộng Diễm cầm điện thoại cổ điển dưới bầu trời sao cùng bó hoa ly hồng',
        chapter: '01 · Lời hẹn',
        lightboxLabel: 'Lời hẹn',
        caption: 'Cuộc gọi từ bầu trời sao',
        story:
          'Một lời hẹn dịu dàng gửi đi dưới bầu trời đêm đầy sao — mời bạn đến chung vui trong ngày mình khép lại những năm tháng sinh viên.',
        indexLabel: '01',
        stamp: '08 · 12 · 2026',
        featuredInHero: true,
      },
      {
        id: 'lilies-portrait',
        src: '/assets/aistudio/175590_H006_______H002-18________0c42d828.jpg',
        alt: 'Nguyễn Thị Mộng Diễm mỉm cười ôm bó hoa ly hồng trong lễ phục tốt nghiệp',
        chapter: '01 · Hoa ly tháng Mười Hai',
        lightboxLabel: 'Hoa ly tháng Mười Hai',
        caption: 'Giữ lại sắc hồng dịu dàng của ngày trưởng thành',
        story:
          'Bó hoa ly hồng trên tay như lời chúc đầu tiên cho chặng đường mới — nhẹ nhàng, thơm ngát và đầy hy vọng. Khoảnh khắc khoác lên mình chiếc áo tốt nghiệp cũng là lúc lòng thấy bình yên nhất.',
        indexLabel: '02',
        stamp: '08 · 12 · 2026',
        featuredInHero: false,
      },
      {
        id: 'serene-smile',
        src: '/assets/aistudio/175930_H006_______H002-18________b4448c54.jpg',
        alt: 'Nguyễn Thị Mộng Diễm nhắm mắt mỉm cười dịu dàng bên bó hoa ly hồng dưới bầu trời sao',
        chapter: '02 · Bình yên',
        lightboxLabel: 'Bình yên',
        caption: 'Lắng nghe thanh xuân khẽ đi qua',
        story:
          'Nhắm mắt một giây để ghi nhớ trọn vẹn mùi hương hoa ly, ánh đèn dịu nhẹ và biết ơn những người đã thương mình suốt quãng đời sinh viên.',
        indexLabel: '03',
        stamp: 'Ký ức thanh xuân',
        featuredInHero: false,
      },
      {
        id: 'joyful-keepsake',
        src: '/assets/aistudio/175800_H006_______H002-18________213a82f8.jpg',
        alt: 'Nguyễn Thị Mộng Diễm rạng rỡ trong áo tốt nghiệp xanh navy và dải lụa đỏ',
        chapter: '03 · Rạng rỡ',
        lightboxLabel: 'Rạng rỡ',
        caption: 'Vẫn giữ nguyên nụ cười hồn nhiên năm ấy',
        story:
          'Dù sắp bước vào một bầu trời mới thật rộng lớn, mình vẫn mong giữ mãi sự vô tư và niềm vui rạng rỡ như khoảnh khắc này.',
        indexLabel: '04',
        stamp: 'Chặng đường mới',
        featuredInHero: false,
      },
    ],
  },
  letter: {
    eyebrow: 'THE LETTER',
    dateline: 'TP. Hồ Chí Minh, tháng 12 năm 2026',
    variants: {
      default: {
        salutation: 'Gửi bạn thân mến,',
        paragraphs: [
          'Có những hành trình đi qua thật nhiều ngày tháng, để rồi đọng lại trong ta bằng những kỷ niệm không thể gọi tên.',
          'Với mình, ngày tốt nghiệp không chỉ là khoảnh khắc nhận một tấm bằng, mà còn là dịp nhìn lại chặng đường đã qua và biết ơn những người đã cùng mình làm nên thanh xuân ấy.',
          'Mình rất mong bạn có mặt, để cùng chia sẻ niềm vui này và lưu lại với nhau thêm một kỷ niệm thật đẹp.',
        ],
        closing: 'Thương mến,',
        signature: 'Mộng Diễm.',
      },
      ban: {
        salutation: 'Bạn thân mến,',
        paragraphs: [
          'Mình sắp nhận bằng tốt nghiệp rồi! Có những hành trình đi qua thật nhiều ngày tháng, để rồi đọng lại trong ta bằng những kỷ niệm không thể gọi tên.',
          'Mình mong bạn đến chung vui, chụp cùng mình vài tấm ảnh và lưu lại một kỷ niệm thật đẹp nhé.',
        ],
        closing: 'Thương mến,',
        signature: 'Mộng Diễm.',
      },
      anh: {
        salutation: 'Anh thân mến,',
        paragraphs: [
          'Em sắp khép lại một chặng đường học tập và bước sang hành trình mới.',
          'Em rất mong anh đến chung vui cùng em trong ngày đặc biệt này ạ.',
        ],
        closing: 'Trân trọng,',
        signature: 'Mộng Diễm.',
      },
      chi: {
        salutation: 'Chị thân mến,',
        paragraphs: [
          'Em sắp khép lại một chặng đường học tập và bước sang hành trình mới.',
          'Em rất mong chị đến chung vui cùng em trong ngày đặc biệt này ạ.',
        ],
        closing: 'Thương mến,',
        signature: 'Mộng Diễm.',
      },
      em: {
        salutation: 'Em thân mến,',
        paragraphs: [
          'Chị sắp nhận bằng tốt nghiệp rồi! Chị mong em đến chung vui, chụp cùng chị vài tấm ảnh và cùng lưu lại một kỷ niệm thật đẹp nhé.',
        ],
        closing: 'Thương mến,',
        signature: 'Chị Mộng Diễm.',
      },
      moinguoi: {
        salutation: 'Mọi người thân mến,',
        paragraphs: [
          'Diễm sắp nhận bằng tốt nghiệp. Diễm rất vui nếu mọi người có thể đến chung vui và cùng Diễm lưu lại một kỷ niệm đáng nhớ.',
        ],
        closing: 'Thương mến,',
        signature: 'Mộng Diễm.',
      },
    } satisfies Record<RecipientGroupKey, LetterCopy>,
  },
  event: {
    eyebrow: 'SAVE THE DATE',
    heading: 'Hẹn bạn ở ngày đặc biệt',
    // 10:30 - 13:00 giờ Việt Nam (UTC+7), Thứ Ba ngày 08/12/2026
    startIso: '2026-12-08T10:30:00+07:00',
    endIso: '2026-12-08T13:00:00+07:00',
    calendarStartUtc: '20261208T033000Z',
    calendarEndUtc: '20261208T060000Z',
    dateTimeBadge: '10:30 · Thứ Ba, 08.12.2026',
    countdownLabel: 'ĐẾM NGƯỢC ĐẾN GIỜ HẸN',
    ongoingTitle: 'Buổi lễ đang diễn ra',
    ongoingDescription: 'Chào đón bạn đến chung vui cùng Mộng Diễm tại Nhà hát Hòa Bình ngay lúc này.',
    endedTitle: 'Buổi lễ đã khép lại trọn vẹn',
    endedDescription: 'Cảm ơn bạn thật nhiều vì đã là một phần ký ức thật đẹp trong ngày tốt nghiệp 08.12.2026.',
    venueLabel: 'ĐỊA ĐIỂM',
    venueName: 'Nhà hát Hòa Bình',
    venueAddress: '240 đường 3 Tháng 2, TP. Hồ Chí Minh',
    mapsQuery: 'Nhà hát Hòa Bình, 240 đường 3 Tháng 2, TP. Hồ Chí Minh',
    calendarTitle: 'Lễ Tốt Nghiệp – Nguyễn Thị Mộng Diễm',
    calendarDetails:
      'A Little Note Under The Stars – Lễ tốt nghiệp của Nguyễn Thị Mộng Diễm. Rất mong bạn có mặt để cùng chia sẻ niềm vui và lưu lại kỷ niệm thật đẹp.',
    mapsButtonLabel: 'Mở Google Maps',
    calendarButtonLabel: 'Thêm vào Google Calendar',
  },
  rsvp: {
    eyebrow: 'A NOTE BACK TO ME',
    heading: 'Bạn sẽ đến chứ?',
    nameLabel: 'Họ và tên',
    namePlaceholder: 'Nhập họ và tên của bạn',
    attendanceLabel: 'Bạn có thể đến chung vui không?',
    attendingOption: 'Mình sẽ đến',
    declinedOption: 'Mình bận mất rồi',
    messageLabel: 'Lời nhắn gửi Mộng Diễm (không bắt buộc)',
    messagePlaceholder: 'Viết vài dòng gửi Diễm...',
    maxMessageLength: 300,
    submitLabel: 'Gửi xác nhận',
    submittingLabel: 'Đang gửi xác nhận...',
    thankYouAttendingTitle: 'Cảm ơn bạn đã xác nhận tham dự!',
    thankYouAttendingBody:
      'Mộng Diễm đã nhận được lời hồi đáp của bạn. Hẹn gặp bạn dưới bầu trời thật đẹp tại Nhà hát Hòa Bình vào 10:30 ngày 08.12.2026 nhé!',
    thankYouDeclinedTitle: 'Cảm ơn lời hồi đáp chân thành của bạn!',
    thankYouDeclinedBody:
      'Dù lỡ hẹn trong buổi lễ, tình cảm và lời chúc của bạn vẫn là món quà rất ý nghĩa với Mộng Diễm. Hẹn gặp bạn vào một dịp thật gần nhé!',
  },
  footer: {
    line1: 'Cảm ơn vì đã là một phần trong hành trình của mình.',
    line2: 'Hẹn gặp bạn nhé!',
    signature: 'WITH LOVE · MỘNG DIỄM · 08.12.2026',
  },
  audio: {
    /**
     * Nhạc nền piano cổ điển: Claude Debussy – Clair de Lune (Laurens Goedhart, CC-BY 3.0).
     * Khi để null, nút nhạc nền sẽ phát giai điệu hộp nhạc tạo bằng Web Audio API.
     */
    customAudioUrl: '/assets/clair-de-lune.mp3' as string | null,
    trackTitle: 'Clair de Lune – Claude Debussy',
  },
  navLinks: [
    { href: '#letter', label: 'Lời mời' },
    { href: '#moments', label: 'Khoảnh khắc' },
    { href: '#event-info', label: 'Địa điểm' },
    { href: '#rsvp', label: 'Xác nhận' },
  ],
} as const;
