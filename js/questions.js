/**
 * 題庫內容模組
 * 集中管理《月子生活迷思大破解》之配分設定、是非題庫與衛教解析。
 * 若未來需擴充週次或調整衛教文字，只需更新此檔案即可。
 */
(function (global) {
  "use strict";

  global.QUIZ_DATA = {
    title: "月子生活迷思大破解",
    pointsPerQuestion: 25,
    totalScore: 100,
    reminder:
      "坐月子首重「均衡飲食、適度活動、良好清潔與保暖」，依個人身體狀況調整，才能坐得健康又舒適！",
    questions: [
      {
        id: 1,
        theme: "bath",
        question: "坐月子期間不能洗頭、洗澡，以免著涼？",
        answer: false,
        explanation:
          "產後可依身體狀況適度洗頭、洗澡，保持清潔有助於舒適與恢復，但要注意保暖、使用溫水並盡快擦乾。"
      },
      {
        id: 2,
        theme: "diet",
        question: "坐月子要大量進補，多吃麻油、酒類料理，才能有奶水？",
        answer: false,
        explanation:
          "產後飲食應均衡、多樣化，適量攝取優質蛋白質、蔬菜與水分，才能幫助身體恢復與維持哺乳；麻油與酒類料理不需過量，且部分媽媽應避免飲酒。"
      },
      {
        id: 3,
        theme: "activity",
        question: "坐月子期間要長時間臥床休息，儘量不要下床活動？",
        answer: false,
        explanation:
          "產後適度且漸進的下床活動，如室內走動、簡單伸展，有助於促進血液循環、預防血栓、加速身體恢復。"
      },
      {
        id: 4,
        theme: "teeth",
        question: "產後不能刷牙嗎？",
        answer: false,
        explanation:
          "產後仍要進食（甚至餐數更多），不刷牙反而容易導致蛀牙、牙周病或牙齦發炎。一定要刷牙，只要選擇刷毛較軟的牙刷搭配溫水，動作輕柔一點即可，也可搭配牙線清潔。"
      }
    ]
  };
})(window);
