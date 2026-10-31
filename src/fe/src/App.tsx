import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-foreground">
      <h1 className="text-3xl font-bold text-emerald-600">
        Cổng thông tin tình nguyện
      </h1>

      <p className="text-muted-foreground">
        React + Tailwind CSS + shadcn/ui
      </p>

      <div className="flex gap-3">
        <Button>Xem chiến dịch</Button>
        <Button variant="outline">Đăng nhập</Button>
      </div>
    </main>
  )
}

export default App