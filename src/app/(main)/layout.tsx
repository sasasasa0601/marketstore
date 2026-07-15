import Header from "@/components/layout/Header";
import BottomNav from "@/components/layout/BottomNav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto relative min-h-screen shadow-2xl shadow-primary/10 border-x border-border/30 bg-background">
        <Header />
        <main className="pt-14 pb-16">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
