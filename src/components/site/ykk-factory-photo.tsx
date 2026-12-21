import Image from "next/image";

export function YkkFactoryPhoto({ login = false }: { login?: boolean }) {
  return (
    <Image
      src="/ykk-bangladesh-factory.jpg"
      alt="YKK Bangladesh manufacturing facility at the Dhaka Export Processing Zone"
      fill
      preload={!login}
      sizes={
        login
          ? "(min-width: 1024px) 52vw, 1px"
          : "(min-width: 1280px) 660px, (min-width: 1024px) 52vw, 100vw"
      }
      className="object-cover object-[50%_72%]"
    />
  );
}


