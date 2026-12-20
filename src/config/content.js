// All personal content lives here. Edit freely.

export const CONFIG = {
  pinCode: '0114',           // Tanggal jadian (DDMM). Kosongkan string ('') untuk melewati PIN.
  partnerName: 'Sayang',
  senderName: 'Robby',

  introLetter: `Hai, Sayang,

Selamat datang di dunia kecil yang sengaja aku bangun hanya untuk kita berdua.

Di setiap sudut tempat ini, aku menitipkan potongan kenangan, rasa terima kasih yang tak pernah cukup diucapkan, dan doa-doa terbaik untuk perjalanan kita di hari spesial ini.

Petunjuk kecil: Nikmati langkahmu pelan-pelan. Temukan kuncinya, buka pintu rumah kita, dan temui seseorang yang sejak tadi menunggumu di dalam.

Karena setiap langkah di sini, selalu bermuara padamu.

Dengan segenap hati,
Robby`,

  dialogues: {
    npcKios: [
      { speaker: 'Penjaga Kios', text: 'Eh, akhirnya orang yang ditunggu-tunggu datang juga! Sebentar ya...' },
      { speaker: 'Penjaga Kios', text: 'Ini, tadi ada yang menitipkan kunci ini khusus buat kamu. Katanya, cuma kamu yang punya tempat di rumah itu.' },
      { speaker: 'Penjaga Kios', text: 'Hati-hati di jalan, ya. Selamat merayakan hari spesial kalian berdua!' },
    ],
    npcPartner: [
      { speaker: 'Sayang', text: 'Akhirnya kamu sampai juga, Sayang...' },
      { speaker: 'Sayang', text: 'Dari tadi aku menunggumu di sini, rasanya kangen sekali.' },
      { speaker: 'Sayang', text: 'Aku menulis sesuatu untukmu di atas meja. Tolong dibaca pelan-pelan, ya?' },
    ],
  },

  mainScrollLetter: `Untuk kamu, rumah paling nyaman yang pernah aku temukan,

Lucu ya bagaimana waktu bekerja. Rasanya baru kemarin aku gugup saat pertama kali bicara denganmu, tapi di saat yang sama, rasanya seperti hatiku sudah mengenalmu sejak lama sekali.

Hari ini adalah pengingat paling indah bahwa keputusan terbaik dalam hidupku adalah memberanikan diri mencintaimu dan memilihmu, lagi dan lagi, setiap harinya.

Terima kasih sudah hadir. Terima kasih sudah tetap menggenggam tanganku bahkan di hari-hari yang berat. Terima kasih sudah menjadi tempatku pulang tanpa perlu berpura-pura menjadi siapa pun.

Aku mungkin tidak tahu semua kejutan yang menanti kita di depan, tapi satu hal yang paling aku yakini: selama kamu ada di sampingku, aku siap melewati semuanya.

Selamat anniversary, Sayang.

Semoga kita selalu kehabisan alasan untuk menyerah, dan tak pernah kehabisan alasan untuk saling jatuh cinta setiap hari.

Selalu milikmu,
Robby`,

  // 41 foto + 9 video otomatis dari public/media/
  albumItems: [
    ...Array.from({ length: 41 }, (_, i) => ({
      image: `./media/images/Gambar (${i + 1}).jpeg`,
      video: null,
      title: `Kenangan #${i + 1}`,
      caption: 'Salah satu potongan waktu favoritku bersamamu.',
    })),
    ...Array.from({ length: 9 }, (_, i) => ({
      image: null,
      video: `./media/videos/video (${i + 1}).mp4`,
      title: `Video #${i + 1}`,
      caption: 'Detik-detik berharga yang ingin selalu aku ulang.',
    })),
  ],

  notes: [
    {
      color: 'yellow',
      title: 'Hal yang Paling Aku Cintai Darimu',
      text: 'Caramu tertawa hingga lupa waktu.\nCaramu peduli pada hal-hal kecil.\nCaramu membuat dunia terasa lebih hangat hanya dengan menjadi dirimu sendiri.',
    },
    {
      color: 'pink',
      title: 'Janji Kecilku',
      text: 'Aku akan selalu di sisimu.\nDi tawa paling lepasmu.\nJuga di lelah dan diam paling beratmu.',
    },
    {
      color: 'green',
      title: 'Doa untuk Kita',
      text: 'Semoga kita terus tumbuh bersama.\nSemoga kita selalu saling menjaga dan menguatkan.\nHari ini, esok, dan selamanya.',
    },
  ],

  // Lagu dari public/media/music/
  playlist: [
    {
      title: 'Bergema Sampai Selamanya',
      artist: 'Nadhif Basalamah',
      src: './media/music/Nadhif Basalamah - bergema sampai selamanya (Official Lyric Video).mp3',
    },
  ],

  cakeMessage: 'Pejamkan matamu sebentar.\nBisikkan satu harapan terbaikmu.\nLalu tiup lilinnya, Sayang.',
  cakeWishResponse: 'Semoga setiap doa baik yang baru saja kamu bisikkan segera menemukan jalannya. Aku akan selalu di sini, menemani dan mendukungmu mewujudkannya satu per satu. Selamat anniversary, cintaku!\n\nJangan lupa buka komputer di sebelah kanan ya, ada kenangan kita di sana.',
};
