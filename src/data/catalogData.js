export const VOCAB_PACKS = [
  {
    id: "v1000",
    label: "1000 từ",
    subtitle: "1000 từ giao tiếp thông dụng nhất",
    theme: "gs-vocab-yellow",
    badge: "ABC",
    accent: "#D97706",
    words: [
      { word: "achieve", phonetic: "/əˈtʃiːv/", meaning: "đạt được, hoàn thành", exampleEn: "She worked hard to achieve her goal.", exampleVi: "Cô ấy làm việc chăm chỉ để đạt mục tiêu." },
      { word: "confident", phonetic: "/ˈkɒnfɪdənt/", meaning: "tự tin", exampleEn: "Speak slowly to sound more confident.", exampleVi: "Hãy nói chậm để nghe tự tin hơn." },
      { word: "improve", phonetic: "/ɪmˈpruːv/", meaning: "cải thiện, nâng cao", exampleEn: "Daily practice will improve your fluency.", exampleVi: "Luyện tập mỗi ngày sẽ cải thiện độ trôi chảy." },
      { word: "schedule", phonetic: "/ˈskedʒuːl/", meaning: "lịch trình, kế hoạch", exampleEn: "Let's check our schedule for tomorrow.", exampleVi: "Hãy kiểm tra lịch trình cho ngày mai nhé." },
      { word: "opportunity", phonetic: "/ˌɒpəˈtjuːnəti/", meaning: "cơ hội", exampleEn: "This project is a great opportunity.", exampleVi: "Dự án này là một cơ hội tuyệt vời." },
    ],
  },
  {
    id: "v3000",
    label: "3000 từ",
    subtitle: "3000 từ Oxford chuẩn học thuật & công việc",
    theme: "gs-vocab-mint",
    badge: "WORD",
    accent: "#0D9488",
    words: [
      { word: "efficient", phonetic: "/ɪˈfɪʃnt/", meaning: "hiệu quả, năng suất", exampleEn: "We need a more efficient workflow.", exampleVi: "Chúng ta cần một quy trình làm việc hiệu quả hơn." },
      { word: "collaborate", phonetic: "/kəˈlæbəreɪt/", meaning: "hợp tác, cộng tác", exampleEn: "Teams collaborate closely on every release.", exampleVi: "Các nhóm hợp tác chặt chẽ trong mỗi lần phát hành." },
      { word: "persuade", phonetic: "/pəˈsweɪd/", meaning: "thuyết phục", exampleEn: "Data helps persuade stakeholders faster.", exampleVi: "Dữ liệu giúp thuyết phục các bên nhanh hơn." },
      { word: "consistent", phonetic: "/kənˈsɪstənt/", meaning: "kiên trì, nhất quán", exampleEn: "Stay consistent for 15 minutes a day.", exampleVi: "Hãy duy trì đều đặn 15 phút mỗi ngày." },
    ],
  },
  {
    id: "verbs",
    label: "Động từ",
    subtitle: "Động từ hành động & cụm động từ thiết yếu",
    theme: "gs-vocab-pink",
    badge: "ACT",
    accent: "#DB2777",
    words: [
      { word: "figure out", phonetic: "/ˈfɪɡər aʊt/", meaning: "tìm ra cách giải quyết", exampleEn: "We will figure out the best solution.", exampleVi: "Chúng ta sẽ tìm ra giải pháp tốt nhất." },
      { word: "carry on", phonetic: "/ˈkæri ɒn/", meaning: "tiếp tục làm gì", exampleEn: "Carry on speaking even if you make a slip.", exampleVi: "Hãy tiếp tục nói ngay cả khi bạn lỡ vấp." },
      { word: "look forward to", phonetic: "/lʊk ˈfɔːwəd tuː/", meaning: "mong đợi", exampleEn: "I look forward to meeting you soon.", exampleVi: "Tôi mong sớm được gặp bạn." },
    ],
  },
  {
    id: "adjectives",
    label: "Tính từ",
    subtitle: "Tính từ miêu tả tự nhiên như người bản xứ",
    theme: "gs-vocab-blue",
    badge: "ADJ",
    accent: "#2563EB",
    words: [
      { word: "fluent", phonetic: "/ˈfluːənt/", meaning: "lưu loát, trôi chảy", exampleEn: "He is fluent in English and Vietnamese.", exampleVi: "Anh ấy nói lưu loát cả tiếng Anh và tiếng Việt." },
      { word: "practical", phonetic: "/ˈpræktɪkl/", meaning: "thực tế, thiết thực", exampleEn: "Focus on practical phrases first.", exampleVi: "Hãy tập trung vào các cụm từ thực tế trước." },
      { word: "remarkable", phonetic: "/rɪˈmɑːkəbl/", meaning: "đáng chú ý, xuất sắc", exampleEn: "You made remarkable progress this month.", exampleVi: "Bạn đã tiến bộ vượt bậc trong tháng này." },
    ],
  },
];

export const GRAMMAR_CARDS = [
  {
    id: "present-simple",
    title: "Hiện tại đơn",
    tag: "Khái niệm",
    theme: "gs-grammar-purple",
    formula: "S + V(s/es) + O  |  S + do/does + not + V",
    concept: "Diễn tả thói quen hàng ngày, sự thật hiển nhiên, lịch trình cố định.",
    examples: [
      { en: "I practice English every morning.", vi: "Tôi luyện tiếng Anh mỗi sáng." },
      { en: "The train leaves at 7:30 AM.", vi: "Chuyến tàu khởi hành lúc 7:30 sáng." },
    ],
  },
  {
    id: "past-simple",
    title: "Quá khứ đơn",
    tag: "Công thức",
    theme: "gs-grammar-teal",
    formula: "S + V2/ed + O  |  S + did + not + V",
    concept: "Diễn tả hành động đã xảy ra và kết thúc hoàn toàn tại một thời điểm trong quá khứ.",
    examples: [
      { en: "We finished the lesson yesterday.", vi: "Chúng tôi đã hoàn thành bài học hôm qua." },
      { en: "Did you enjoy the English podcast?", vi: "Bạn có thích tập podcast tiếng Anh đó không?" },
    ],
  },
  {
    id: "future-simple",
    title: "Tương lai đơn",
    tag: "Cách dùng",
    theme: "gs-grammar-amber",
    formula: "S + will + V(nguyên mẫu) + O",
    concept: "Diễn tả quyết định tại thời điểm nói, lời hứa hoặc dự đoán không có căn cứ chắc chắn.",
    examples: [
      { en: "I will help you review these words.", vi: "Tôi sẽ giúp bạn ôn lại những từ này." },
      { en: "You will speak more naturally soon.", vi: "Bạn sẽ sớm nói tự nhiên hơn thôi." },
    ],
  },
  {
    id: "present-perfect",
    title: "Hiện tại hoàn thành",
    tag: "Dấu hiệu",
    theme: "gs-grammar-rose",
    formula: "S + have/has + V3/ed + O",
    concept: "Diễn tả hành động bắt đầu trong quá khứ và vẫn còn liên quan tới hiện tại (since, for, already, yet).",
    examples: [
      { en: "She has learned 500 words since May.", vi: "Cô ấy đã học 500 từ kể từ tháng 5." },
    ],
  },
];

export const MOCK_TESTS = [
  {
    id: "toeic-mini-1",
    title: "Đề thi thử TOEIC Part 5 — Mini Test",
    badge: "TOEIC · Miễn phí",
    questions: [
      {
        id: "q1",
        prompt: "Ms. Linh _____ the quarterly report before the meeting started.",
        options: ["completes", "completed", "completing", "complete"],
        answer: "completed",
        explanation: "Hành động xảy ra trước một mốc trong quá khứ (before the meeting started) dùng thì Quá khứ đơn.",
      },
      {
        id: "q2",
        prompt: "All staff members are encouraged to participate _____ the workshop.",
        options: ["on", "at", "in", "for"],
        answer: "in",
        explanation: "Cấu trúc cố định: participate in + danh từ (tham gia vào hoạt động nào đó).",
      },
      {
        id: "q3",
        prompt: "The new app interface is much more _____ than the previous version.",
        options: ["intuition", "intuitively", "intuitive", "intuit"],
        answer: "intuitive",
        explanation: "Sau 'more' và động từ to-be 'is' cần một tính từ: intuitive (trực quan).",
      },
    ],
  },
  {
    id: "ielts-vocab-1",
    title: "IELTS Speaking & Grammar Quick Check",
    badge: "IELTS · Miễn phí",
    questions: [
      {
        id: "iq1",
        prompt: "If you _____ consistently every day, your pronunciation will improve rapidly.",
        options: ["practice", "practiced", "will practice", "practicing"],
        answer: "practice",
        explanation: "Câu điều kiện loại 1: If + S + V (hiện tại đơn), S + will + V.",
      },
      {
        id: "iq2",
        prompt: "Which phrase best means 'tiếp tục cố gắng'?",
        options: ["give up", "keep going", "turn down", "put off"],
        answer: "keep going",
        explanation: "'keep going' nghĩa là tiếp tục duy trì/cố gắng; 'give up' là từ bỏ.",
      },
    ],
  },
];

export const KNOWLEDGE_ARTICLES = [
  {
    id: "two-minute-speaking",
    title: "Cách nói tiếng Anh trong hai phút không ngừng",
    summary: "Sự lưu loát là về đà, không phải sự hoàn hảo. Đừng sợ sai, hãy tiếp tục nói và mô tả từ ngữ một cách tự nhiên...",
    bg: "#EEF2FF",
    accent: "#4F46E5",
    readTime: "3 phút đọc",
    paragraphs: [
      "Nhiều người học bị khựng lại giữa câu vì cố dịch từng từ sang tiếng Việt hoặc sợ sai ngữ pháp. Bí quyết để nói trôi chảy là giữ nhịp nói liên tục trong 120 giây.",
      "Bước 1: Chọn một chủ đề quen thuộc (bữa sáng hôm nay, công việc gần nhất). Bấm đồng hồ 2 phút và nói không dừng.",
      "Bước 2: Nếu quên 1 từ, hãy mô tả nó bằng từ đơn giản hơn (ví dụ quên 'umbrella' thì nói 'the thing we use when it rains').",
      "Bước 3: Ghi âm lại và nghe lại đúng 1 lần để rút 2 cụm từ cần cải thiện cho ngày mai.",
    ],
  },
  {
    id: "speak-while-cooking",
    title: "Cách luyện nói tiếng Anh khi nấu ăn hoặc dọn dẹp",
    summary: "Biến việc nhà thành bài học tiếng Anh. Luyện nói thành tiếng khi nấu ăn và dọn dẹp để tăng phản xạ mỗi ngày...",
    bg: "#ECFDF5",
    accent: "#059669",
    readTime: "4 phút đọc",
    paragraphs: [
      "Bạn không cần ngồi bàn học 2 tiếng mới giỏi tiếng Anh. Hãy tận dụng 15 phút nấu ăn hoặc dọn phòng để tường thuật mọi hành động bằng tiếng Anh (Self-talk).",
      "Ví dụ: 'Now I am washing the vegetables. Next, I will boil some water and make a cup of coffee.'",
      "Cách luyện này giúp não bộ liên kết trực tiếp giữa hành động thực tế và câu tiếng Anh mà không cần qua bước dịch trung gian.",
    ],
  },
  {
    id: "shadowing-14-days",
    title: "Phương pháp Shadowing cải thiện phát âm trong 14 ngày",
    summary: "Nghe và nhại theo ngữ điệu người bản xứ chậm hơn 0.5 giây giúp khẩu hình và trọng âm tự nhiên vượt bậc...",
    bg: "#FFF7ED",
    accent: "#EA580C",
    readTime: "3 phút đọc",
    paragraphs: [
      "Shadowing là kỹ thuật nghe một đoạn hội thoại ngắn (30–60 giây) và đọc đuổi theo ngay lập tức, bắt chước y hệt ngữ điệu lên xuống và chỗ nối âm.",
      "Chỉ cần 10 phút mỗi tối với cùng 1 đoạn audio trong 3 ngày liên tiếp, bạn sẽ thấy tốc độ nghe hiểu và phát âm rõ ràng hơn hẳn.",
    ],
  },
];
