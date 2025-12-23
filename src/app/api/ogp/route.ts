import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch URL' }, { status: 400 });
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Try to get OGP image
    let image = $('meta[property="og:image"]').attr('content') ||
                $('meta[name="og:image"]').attr('content') ||
                $('meta[property="twitter:image"]').attr('content') ||
                $('meta[name="twitter:image"]').attr('content');

    // If no OGP image, try to find the first large image
    if (!image) {
      const images = $('img').toArray();
      for (const img of images) {
        const src = $(img).attr('src');
        const width = parseInt($(img).attr('width') || '0', 10);
        const height = parseInt($(img).attr('height') || '0', 10);

        if (src && (width >= 200 || height >= 200 || (!width && !height))) {
          // Make sure the URL is absolute
          if (src.startsWith('http')) {
            image = src;
          } else if (src.startsWith('//')) {
            image = 'https:' + src;
          } else if (src.startsWith('/')) {
            const urlObj = new URL(url);
            image = urlObj.origin + src;
          } else {
            const urlObj = new URL(url);
            image = urlObj.origin + '/' + src;
          }
          break;
        }
      }
    }

    // Make sure the image URL is absolute
    if (image && !image.startsWith('http')) {
      if (image.startsWith('//')) {
        image = 'https:' + image;
      } else if (image.startsWith('/')) {
        const urlObj = new URL(url);
        image = urlObj.origin + image;
      }
    }

    // Get title as fallback info
    const title = $('meta[property="og:title"]').attr('content') ||
                  $('title').text() ||
                  '';

    return NextResponse.json({
      image: image || null,
      title: title.trim(),
    });
  } catch (error) {
    console.error('OGP fetch error:', error);
    return NextResponse.json({ error: 'Failed to process URL' }, { status: 500 });
  }
}
