import type { JournalEntry } from "@/domain/journal-entry";

/** A journal entry in the books. Its id is the entry number people see. */
export interface PostedEntry extends JournalEntry {
  readonly id: number;
}

export interface JournalFilter {
  /** The first date that counts. */
  readonly from?: string;
  /** The last date that counts. */
  readonly to?: string;
}

/** Entries are only ever added: nothing in the books is changed or removed. */
export interface JournalRepository {
  add(entry: JournalEntry): void;
  /** The entries that match every part of the filter, newest first. */
  list(filter: JournalFilter): PostedEntry[];
}
