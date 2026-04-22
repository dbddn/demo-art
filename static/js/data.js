(function () {
  const firstImageCritique = [
    {
      id: "ann-1-1",
      title: "人物剪影焦点",
      description: "人物位于雾气中心，叙事性成立。建议增强背光边缘，让主体从蓝色雾层中更清晰地浮出。",
      box: { x: 53, y: 39, width: 8, height: 26 }
    },
    {
      id: "ann-1-2",
      title: "湿地反光层次",
      description: "石板路的倒影很好地连接了前景与远景，可加入更细碎的高光，强化雨后质感。",
      box: { x: 35, y: 66, width: 32, height: 20 }
    },
    {
      id: "ann-1-3",
      title: "霓虹信息面板",
      description: "紫色科技界面是赛博感的主要来源。建议控制亮度外溢，避免压过中心人物。",
      box: { x: 65, y: 26, width: 24, height: 24 }
    },
    {
      id: "ann-1-4",
      title: "顶部结构压迫感",
      description: "横梁和管线形成强透视框架，适合继续强化东方建筑与工业管线的融合关系。",
      box: { x: 33, y: 3, width: 35, height: 16 }
    },
    {
      id: "ann-1-5",
      title: "左侧工业装置",
      description: "粗管道带来世界观线索，但暗部信息偏密。建议提亮边缘轮廓，保留机械细节。",
      box: { x: 0, y: 24, width: 17, height: 40 }
    },
    {
      id: "ann-1-6",
      title: "暖色灯笼节奏",
      description: "灯笼提供温度与文化识别，可以增加少量暖光反射，让冷暖对比更有呼吸。",
      box: { x: 82, y: 0, width: 11, height: 13 }
    }
  ];

  const followupCritique = [
    {
      title: "冷暖关系可拉开",
      description: "背景冷色和主体色彩接近，建议局部加入互补色提升分离度。",
      box: { x: 47, y: 31, width: 30, height: 31 }
    },
    {
      title: "前景节奏可加强",
      description: "前景元素较平均，可让局部笔触更大，形成近中远层次。",
      box: { x: 12, y: 68, width: 42, height: 20 }
    },
    {
      title: "主体边缘可细化",
      description: "主体区域已经明确，可加入更精致的局部轮廓和材质纹理。",
      box: { x: 42, y: 24, width: 20, height: 34 }
    }
  ];

  window.ArtData = {
    firstImageCritique,
    followupCritique,
    imageUrls: ["photo1.jpeg", "photo1.jpeg", "photo1.jpeg", "photo1.jpeg"],
    defaultPrompt:
      "一幅电影感的未来东方庭院，湿润石板路反射霓虹，人物站在柔和雾气中，融合水墨留白与赛博朋克细节。"
  };
})();
