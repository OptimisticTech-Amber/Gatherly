import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="relative min-h-screen container mx-auto pt-40 md:pt-32">
      <Header />
      {/* Background glow effects (behind everything) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#F7374F] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#c0ff02b0] rounded-full blur-3xl" />
      </div>
      <div>
        {/* Hero Section */}

        <section className="pb-16 relative overflow-hidden">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
            {/* Left content */}
            <div className="text-center sm:text-left">
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-6 leading-[0.95] tracking-tight">
                Discover{" "}
                <span className="bg-linear-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
                  events
                </span>{" "}
                <br />& Bring people{" "}
                <span className="bg-linear-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
                  together
                </span>
                <br />
              </h1>

              <p className="text-lg sm:text-xl text-gray-400 mb-12 max-w-lg font-light">
                Whether you&apos;re hosting or attending, Gatherly makes every
                event memorable. Join our community today.
              </p>

              <Link href="/explore">
                <Button size="lg" className={"rounded-full"}>
                  Get Started
                </Button>
              </Link>
            </div>

            {/* Right - 3D Phone Mockup */}
            <div className="relative block">
              <video
                width="100%"
                height="100%"
                loop
                playsInline
                autoPlay
                muted
                className="w-full h-auto"
              >
                <source
                  src="https://cdn.lu.ma/landing/phone-dark.mp4"
                  type="video/mp4;codecs=hvc1"
                />
                <source
                  src="https://cdn.lu.ma/landing/phone-dark.webm"
                  type="video/webm"
                />
              </video>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
