import { NextRequest, NextResponse } from 'next/server';
import { FILE_DRAFT_ID, SESSION_COOKIE } from '@/lib/static/constants';
import { prisma } from '@/lib/static/prisma';
import { CreateFileParams } from '@/lib/static/types';
import AuthHelpers from '@/lib/utils/AuthHelpers';

export const PUT = async (request: NextRequest) => {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const role = token ? await AuthHelpers.verifyToken(token) : null;

    if (role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, tags, body } = (await request.json()) as CreateFileParams;

    await prisma.fileDraft.upsert({
        where: { id: FILE_DRAFT_ID },
        create: { id: FILE_DRAFT_ID, title, tags, body },
        update: { title, tags, body },
    });

    return NextResponse.json({ success: true });
};

export const DELETE = async (request: NextRequest) => {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const role = token ? await AuthHelpers.verifyToken(token) : null;

    if (role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.fileDraft.deleteMany({ where: { id: FILE_DRAFT_ID } });

    return NextResponse.json({ success: true });
};
