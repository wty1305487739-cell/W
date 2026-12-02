// 后续提供博客名称、头像、标签、内容和歌曲后，在这里替换即可。
// 音乐说明：neteaseId 用于链接网易云歌曲页面；audioUrl 需要填写可合法播放的音频地址。
// 网易云歌曲页/外链播放器不能保证向自定义播放器提供音频、进度和歌词控制。
window.BLOG_CONFIG = {
  siteName: "Y.の博客",
  defaultTheme: "dark",
  ownerName: "Y.",
  ownerBio: "在自己的频率里，认真记录每一天。",
  avatarUrl: "",
  // 已确认的昼夜示例：白天落云宗配网页轻雾，夜晚月夜原视频。
  backgrounds: {
    light: { posterUrl: "./assets/backgrounds/day-luoyun-static.jpg", title: "白天 · 韩立落云宗", blur: 0, blurKey: "luoyun", brightness: 104, mist: true },
    dark: { posterUrl: "./assets/backgrounds/night-poster.jpg", videoUrl: "./assets/backgrounds/night-original.mp4", title: "夜晚 · 南宫婉月夜", blur: 0 }
  },
  profileArt: {
    light: { imageUrl: "./assets/backgrounds/night-dragon-static.jpg" },
    dark: {
      defaultChoice: "que",
      choices: [
        { id: "que", title: "南宫阙2.0", imageUrl: "./assets/profile-nangongque20.jpg" },
        { id: "sisters", title: "南宫婉师姐妹", imageUrl: "./assets/profile-nangong-sisters.jpg" }
      ]
    }
  },
  // 未播放音乐时显示的凡人台词；第一句为默认，点击文字栏换一句。
  idleQuotes: [
    "人生如棋，落子无悔；如箭离弦，永不回头。",
    "纵使蹉跎一生，也要争那一线天机。",
    "毕竟相识一场。",
    "事出反常必有妖。"
  ],
  tags: [],
  stats: { articles: 0, moments: 0, photos: 0 },
  entries: [],
  tracks: [
    {
      title: "不凡",
      artist: "王铮亮",
      audioUrl: "./login/media/bufan.m4a",
      coverUrl: "./assets/backgrounds/night-dragon-static.jpg",
      themeCover: true
    }
  ]
};
