import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/static/constants';
import { prisma } from '@/lib/static/prisma';
import { CreateFileParams } from '@/lib/static/types';
import AuthHelpers from '@/lib/utils/AuthHelpers';
import FileHelpers from '@/lib/utils/FileHelpers';

export const POST = async (request: NextRequest) => {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const role = token ? await AuthHelpers.verifyToken(token) : null;

    if (role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, tags, body } = (await request.json()) as CreateFileParams;

    if (!title?.trim() || !body?.trim()) {
        return NextResponse.json(
            { error: 'Title and body are required' },
            { status: 400 }
        );
    }

    const baseSlug = FileHelpers.slugify(title);
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.files.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
    }

    const record = await prisma.files.create({
        data: { slug, title, tags, body },
    });

    return NextResponse.json({ success: true, slug: record.slug });
};
