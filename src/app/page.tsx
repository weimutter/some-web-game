import Link from "next/link";

interface AppItem {
  name: string;
  description: string;
  href: string;
  status: "ready" | "coming-soon";
}

interface Category {
  title: string;
  items: AppItem[];
}

const categories: Category[] = [
  {
    title: "游戏",
    items: [
      { name: "2048", description: "经典数字合并游戏（含排行榜）", href: "/games/2048", status: "ready" },
      { name: "贪吃蛇", description: "经典贪吃蛇游戏", href: "/games/snake", status: "ready" },
      { name: "俄罗斯方块", description: "经典方块消除", href: "/games/tetris", status: "ready" },
      { name: "扫雷", description: "三种难度可选", href: "/games/minesweeper", status: "ready" },
      { name: "记忆翻牌", description: "卡片配对游戏", href: "/games/memory-card", status: "ready" },
      { name: "打地鼠", description: "30秒挑战", href: "/games/whack-a-mole", status: "ready" },
      { name: "井字棋", description: "支持在线对战", href: "/games/tic-tac-toe", status: "ready" },
      { name: "迷宫", description: "支持难度选择,支持使用迷雾", href: "/games/maze", status: "ready" },
      { name: "汉诺塔", description: "经典智力游戏", href: "/games/hanoi", status: "ready" },
    ],
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100 p-8 pb-20 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="max-w-6xl mx-auto flex flex-col gap-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
            Game Gemini
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            休闲游戏与实用工具集合
          </p>
        </header>

        <div className="flex flex-col gap-12">
          {categories.map((category) => (
            <section key={category.title} className="space-y-6">
              <h2 className="text-2xl font-bold border-l-4 border-blue-500 pl-4">
                {category.title}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {category.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="group relative block p-6 bg-white dark:bg-zinc-800 rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-200 dark:border-zinc-700 hover:-translate-y-1"
                  >
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xl font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {item.description}
                      </p>
                      {item.status === "coming-soon" && (
                        <span className="absolute top-4 right-4 text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 rounded-full">
                          开发中
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="mt-20 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>© 2024 Game Gemini. All rights reserved.</p>
      </footer>
    </div>
  );
}