"use client";

import type { SupportedLocale } from "../config/locales";
import { t } from "../i18n";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "./pagination";

interface AppPaginationProps {
  page: number;
  onPageChange: (page: number) => void;
  locale: SupportedLocale;
}

type PaginationItemType = number | "ellipsis-start";

function getPages(page: number): PaginationItemType[] {
  const safePage = Math.max(1, page);
  const start = Math.max(1, safePage - 1);
  const end = safePage + 1;

  const items: PaginationItemType[] = [];

  if (start > 1) {
    items.push(1);
    if (start > 2) items.push("ellipsis-start");
  }

  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  return items;
}

export function AppPagination({ page, onPageChange, locale }: AppPaginationProps) {
  const items = getPages(page);
  const isFirst = page <= 1;

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={(e) => {
              e.preventDefault();
              if (!isFirst) onPageChange(page - 1);
            }}
            className={isFirst ? "pointer-events-none opacity-50" : undefined}
            text={t("paginationPrev", locale)}
          />
        </PaginationItem>

        {items.map((item) => (
          <PaginationItem key={item}>
            {item === "ellipsis-start" ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                isActive={item === page}
                onClick={(e) => {
                  e.preventDefault();
                  if (item !== page) onPageChange(item);
                }}
              >
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            onClick={(e) => {
              e.preventDefault();
              onPageChange(page + 1);
            }}
            text={t("paginationNext", locale)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
