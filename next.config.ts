import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        // Optimize katmanini kapat: tum resimler dogrudan statik dosya olarak akar
        // (/_next/image?url=... katmani bazi aglarda/on telefonlarda engellenmekte)
        unoptimized: true,

        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.migrosone.com',
            },
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
    },
};

export default nextConfig;