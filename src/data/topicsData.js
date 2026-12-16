export const VOCAB_TOPICS = [
  {
    id: "books",
    name: "Sách",
    count: 29,
    words: [
      { word: "chapter", phonetic: "/ˈtʃæptər/", meaning: "chương sách", exampleEn: "I finished the first chapter tonight.", exampleVi: "Tôi đã đọc xong chương đầu tiên tối nay." },
      { word: "author", phonetic: "/ˈɔːθər/", meaning: "tác giả", exampleEn: "Who is your favorite author?", exampleVi: "Tác giả yêu thích của bạn là ai?" },
      { word: "summary", phonetic: "/ˈsʌməri/", meaning: "bản tóm tắt", exampleEn: "Write a short summary of the book.", exampleVi: "Hãy viết một bản tóm tắt ngắn về cuốn sách." },
      { word: "library", phonetic: "/ˈlaɪbrəri/", meaning: "thư viện", exampleEn: "She studies at the city library.", exampleVi: "Cô ấy học bài ở thư viện thành phố." },
    ],
  },
  {
    id: "environment",
    name: "Môi trường",
    count: 69,
    words: [
      { word: "recycle", phonetic: "/ˌriːˈsaɪkl/", meaning: "tái chế", exampleEn: "We recycle plastic bottles every week.", exampleVi: "Chúng tôi tái chế chai nhựa mỗi tuần." },
      { word: "climate", phonetic: "/ˈklaɪmət/", meaning: "khí hậu", exampleEn: "Climate change affects every country.", exampleVi: "Biến đổi khí hậu ảnh hưởng đến mọi quốc gia." },
      { word: "sustainable", phonetic: "/səˈsteɪnəbl/", meaning: "bền vững", exampleEn: "We aim for sustainable growth.", exampleVi: "Chúng tôi hướng tới sự phát triển bền vững." },
    ],
  },
  {
    id: "emotions",
    name: "Cảm xúc",
    count: 20,
    words: [
      { word: "grateful", phonetic: "/ˈɡreɪtfl/", meaning: "biết ơn", exampleEn: "I am grateful for your support.", exampleVi: "Tôi rất biết ơn sự hỗ trợ của bạn." },
      { word: "curious", phonetic: "/ˈkjʊəriəs/", meaning: "tò mò, ham học hỏi", exampleEn: "Stay curious and keep asking questions.", exampleVi: "Hãy luôn tò mò và tiếp tục đặt câu hỏi." },
      { word: "relieved", phonetic: "/rɪˈliːvd/", meaning: "nhẹ nhõm", exampleEn: "He felt relieved after the exam.", exampleVi: "Anh ấy thấy nhẹ nhõm sau kỳ thi." },
    ],
  },
  {
    id: "study",
    name: "Học tập",
    count: 35,
    words: [
      { word: "deadline", phonetic: "/ˈdedlaɪn/", meaning: "hạn chót", exampleEn: "The assignment deadline is Friday.", exampleVi: "Hạn nộp bài tập là thứ Sáu." },
      { word: "review", phonetic: "/rɪˈvjuː/", meaning: "ôn tập, xem lại", exampleEn: "Review your notes before sleeping.", exampleVi: "Hãy ôn lại ghi chú trước khi ngủ." },
      { word: "progress", phonetic: "/ˈprəʊɡres/", meaning: "tiến bộ", exampleEn: "Small steps create big progress.", exampleVi: "Những bước nhỏ tạo nên tiến bộ lớn." },
    ],
  },
  {
    id: "health",
    name: "Sức khỏe",
    count: 17,
    words: [
      { word: "habit", phonetic: "/ˈhæbɪt/", meaning: "thói quen", exampleEn: "Drinking water is a healthy habit.", exampleVi: "Uống nước là một thói quen tốt cho sức khỏe." },
      { word: "energy", phonetic: "/ˈenədʒi/", meaning: "năng lượng", exampleEn: "A short walk boosts your energy.", exampleVi: "Đi bộ ngắn giúp tăng năng lượng." },
      { word: "balance", phonetic: "/ˈbæləns/", meaning: "sự cân bằng", exampleEn: "Maintain a good work-life balance.", exampleVi: "Hãy giữ cân bằng giữa công việc và cuộc sống." },
    ],
  },
  {
    id: "time",
    name: "Thời gian",
    count: 67,
    words: [
      { word: "punctual", phonetic: "/ˈpʌŋktʃuəl/", meaning: "đúng giờ", exampleEn: "She is always punctual for meetings.", exampleVi: "Cô ấy luôn đúng giờ trong các cuộc họp." },
      { word: "schedule", phonetic: "/ˈskedʒuːl/", meaning: "lịch trình", exampleEn: "Let me check my schedule.", exampleVi: "Để tôi kiểm tra lịch trình của mình." },
      { word: "meanwhile", phonetic: "/ˈmiːnwaɪl/", meaning: "trong lúc đó", exampleEn: "Meanwhile, we can prepare the slides.", exampleVi: "Trong lúc đó, ta có thể chuẩn bị slide." },
    ],
  },
  {
    id: "food",
    name: "Đồ ăn",
    count: 95,
    words: [
      { word: "ingredient", phonetic: "/ɪnˈɡriːdiənt/", meaning: "nguyên liệu", exampleEn: "Fresh ingredients make the dish tasty.", exampleVi: "Nguyên liệu tươi giúp món ăn ngon hơn." },
      { word: "flavor", phonetic: "/ˈfleɪvər/", meaning: "hương vị", exampleEn: "This coffee has a rich flavor.", exampleVi: "Ly cà phê này có hương vị đậm đà." },
      { word: "appetizer", phonetic: "/ˈæpɪtaɪzər/", meaning: "món khai vị", exampleEn: "Would you like an appetizer first?", exampleVi: "Bạn có muốn dùng món khai vị trước không?" },
    ],
  },
  {
    id: "tech",
    name: "Công nghệ",
    count: 415,
    words: [
      { word: "deploy", phonetic: "/dɪˈplɔɪ/", meaning: "triển khai", exampleEn: "We deploy updates every Friday.", exampleVi: "Chúng tôi triển khai bản cập nhật mỗi thứ Sáu." },
      { word: "interface", phonetic: "/ˈɪntəfeɪs/", meaning: "giao diện", exampleEn: "The app has a clean interface.", exampleVi: "Ứng dụng có giao diện rất sạch sẽ." },
      { word: "automate", phonetic: "/ˈɔːtəmeɪt/", meaning: "tự động hóa", exampleEn: "AI helps automate repetitive tasks.", exampleVi: "AI giúp tự động hóa các việc lặp lại." },
    ],
  },
  {
    id: "computer",
    name: "Máy tính",
    count: 28,
    words: [
      { word: "shortcut", phonetic: "/ˈʃɔːtkʌt/", meaning: "phím tắt", exampleEn: "Use keyboard shortcuts to save time.", exampleVi: "Dùng phím tắt để tiết kiệm thời gian." },
      { word: "backup", phonetic: "/ˈbækʌp/", meaning: "sao lưu", exampleEn: "Always keep a cloud backup.", exampleVi: "Luôn giữ một bản sao lưu trên đám mây." },
    ],
  },
  {
    id: "education",
    name: "Giáo dục",
    count: 37,
    words: [
      { word: "curriculum", phonetic: "/kəˈrɪkjələm/", meaning: "chương trình học", exampleEn: "The curriculum focuses on speaking.", exampleVi: "Chương trình học tập trung vào kỹ năng nói." },
      { word: "mentor", phonetic: "/ˈmentɔːr/", meaning: "người hướng dẫn", exampleEn: "A good mentor speeds up your learning.", exampleVi: "Người hướng dẫn giỏi giúp bạn học nhanh hơn." },
    ],
  },
  {
    id: "colors",
    name: "Màu sắc",
    count: 17,
    words: [
      { word: "vibrant", phonetic: "/ˈvaɪbrənt/", meaning: "rực rỡ, sống động", exampleEn: "The design uses a vibrant red accent.", exampleVi: "Thiết kế dùng điểm nhấn màu đỏ sống động." },
      { word: "neutral", phonetic: "/ˈnjuːtrəl/", meaning: "trung tính", exampleEn: "Neutral tones keep the screen calm.", exampleVi: "Tông màu trung tính giúp màn hình dịu mắt." },
    ],
  },
  {
    id: "body",
    name: "Cơ thể",
    count: 26,
    words: [
      { word: "posture", phonetic: "/ˈpɒstʃər/", meaning: "tư thế", exampleEn: "Keep a straight posture when sitting.", exampleVi: "Hãy giữ tư thế ngồi thẳng lưng." },
      { word: "breathe", phonetic: "/briːð/", meaning: "hít thở", exampleEn: "Breathe deeply before your presentation.", exampleVi: "Hít thở sâu trước khi thuyết trình." },
    ],
  },
  {
    id: "construction",
    name: "Xây dựng",
    count: 80,
    words: [
      { word: "foundation", phonetic: "/faʊnˈdeɪʃn/", meaning: "nền móng", exampleEn: "Grammar is the foundation of clear writing.", exampleVi: "Ngữ pháp là nền móng của việc viết rõ ràng." },
      { word: "blueprint", phonetic: "/ˈbluːprɪnt/", meaning: "bản thiết kế", exampleEn: "We reviewed the project blueprint today.", exampleVi: "Hôm nay chúng tôi đã xem lại bản thiết kế dự án." },
    ],
  },
  {
    id: "animals",
    name: "Động vật",
    count: 345,
    words: [
      { word: "habitat", phonetic: "/ˈhæbɪtæt/", meaning: "môi trường sống", exampleEn: "Forests are the natural habitat of many birds.", exampleVi: "Rừng là môi trường sống tự nhiên của nhiều loài chim." },
      { word: "species", phonetic: "/ˈspiːʃiːz/", meaning: "loài sinh vật", exampleEn: "Protecting rare species is everyone's duty.", exampleVi: "Bảo vệ các loài quý hiếm là trách nhiệm của mọi người." },
    ],
  },
];

export const LISTENING_LESSONS = [
  {
    id: "l1",
    level: "easy",
    levelLabel: "Dễ",
    duration: "00:18",
    en: "Is her job here in the suburbs?",
    vi: "Công việc của chị ấy có ở ngoại ô này không?",
  },
  {
    id: "l2",
    level: "easy",
    levelLabel: "Dễ",
    duration: "00:14",
    en: "Where are you from, and how long have you lived in Hanoi?",
    vi: "Bạn đến từ đâu và bạn đã sống ở Hà Nội bao lâu rồi?",
  },
  {
    id: "l3",
    level: "easy",
    levelLabel: "Dễ",
    duration: "00:20",
    en: "I usually drink a cup of coffee before I start reading my emails.",
    vi: "Tôi thường uống một tách cà phê trước khi bắt đầu đọc email.",
  },
  {
    id: "l4",
    level: "medium",
    levelLabel: "Trung bình",
    duration: "00:26",
    en: "Could we reschedule our client meeting to three o'clock tomorrow afternoon?",
    vi: "Chúng ta có thể dời cuộc họp khách hàng sang 3 giờ chiều mai được không?",
  },
  {
    id: "l5",
    level: "medium",
    levelLabel: "Trung bình",
    duration: "00:28",
    en: "Practicing English for ten minutes every day is much better than studying once a week.",
    vi: "Luyện tiếng Anh 10 phút mỗi ngày hiệu quả hơn nhiều so với chỉ học một lần một tuần.",
  },
  {
    id: "l6",
    level: "hard",
    levelLabel: "Khó",
    duration: "00:34",
    en: "To achieve long-term fluency, focus on expressing your ideas clearly rather than translating word by word.",
    vi: "Để đạt được sự lưu loát lâu dài, hãy tập trung diễn đạt ý rõ ràng thay vì dịch từng từ một.",
  },
];

export const GAME_FAST_VOCAB = [
  { q: "achieve", options: ["đạt được", "từ bỏ", "trì hoãn", "thất bại"], a: "đạt được" },
  { q: "consistent", options: ["kiên trì, đều đặn", "ngẫu nhiên", "vội vàng", "mơ hồ"], a: "kiên trì, đều đặn" },
  { q: "reschedule", options: ["dời lịch", "hủy bỏ", "đến muộn", "đặt cọc"], a: "dời lịch" },
  { q: "grateful", options: ["biết ơn", "tức giận", "lo lắng", "bất ngờ"], a: "biết ơn" },
  { q: "fluent", options: ["lưu loát", "chậm chạp", "cứng nhắc", "im lặng"], a: "lưu loát" },
  { q: "efficient", options: ["hiệu quả", "lãng phí", "phức tạp", "nguy hiểm"], a: "hiệu quả" },
];

export const GAME_FAST_PHRASES = [
  { q: "Cụm từ nào nghĩa là 'tìm ra giải pháp'?", options: ["figure out", "give up", "turn off", "put away"], a: "figure out" },
  { q: "Cụm từ nào nghĩa là 'mong đợi gặp bạn'?", options: ["look forward to", "look after", "look out", "look down on"], a: "look forward to" },
  { q: "Cụm từ nào nghĩa là 'tiếp tục cố gắng'?", options: ["carry on", "call off", "drop out", "break down"], a: "carry on" },
  { q: "Cụm từ nào nghĩa là 'tham gia vào'?", options: ["participate in", "depend on", "belong to", "consist of"], a: "participate in" },
];

export const GAME_TENSE_CHALLENGE = [
  { q: "Tomorrow, we _____ the new English app.", options: ["will launch", "launched", "launching", "launches"], a: "will launch" },
  { q: "She _____ English every morning.", options: ["practices", "practiced", "will practice", "practicing"], a: "practices" },
  { q: "They _____ the report yesterday afternoon.", options: ["finished", "finish", "will finish", "finishing"], a: "finished" },
  { q: "I _____ 200 new words since last month.", options: ["have learned", "learned", "learn", "will learn"], a: "have learned" },
];
