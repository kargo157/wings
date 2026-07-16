import type { RateName } from '../api/generated/models';

/**
 * Looks up an entry in a rate detail's `values` object by rate name,
 * resolving through the registry's aliases: a renamed rate keeps its old
 * key on historical rate rows, so every spelling the name has ever had
 * must find the value. Matching is case-insensitive.
 *
 * @param values   the rate detail's values JSON (name → value)
 * @param name     the rate name to look up (any current or former spelling)
 * @param registry rate-name registry rows (name + aliases) from /api/rate-names
 */
/**
 * True when two spellings refer to the same rate name — either equal
 * (case-insensitive) or connected through a registry entry's aliases.
 */
export function sameRateName(a: string, b: string, registry: RateName[] | undefined): boolean {
    if (a.toLowerCase() === b.toLowerCase()) { return true; }
    const contains = (r: RateName, wanted: string) =>
        (r.name ?? '').toLowerCase() === wanted ||
        (r.aliases ?? []).some((al) => al.toLowerCase() === wanted);
    return (registry ?? []).some((r) => contains(r, a.toLowerCase()) && contains(r, b.toLowerCase()));
}

export function resolveRateEntry<T>(
    values: Record<string, T> | undefined | null,
    name: string,
    registry: RateName[] | undefined,
): T | undefined {
    if (!values) { return undefined; }

    const keys = Object.keys(values);
    const findKey = (wanted: string) =>
        keys.find((k) => k.toLowerCase() === wanted.toLowerCase());

    const direct = findKey(name);
    if (direct !== undefined) { return values[direct]; }

    const wanted = name.toLowerCase();
    const group = (registry ?? []).find((r) =>
        (r.name ?? '').toLowerCase() === wanted ||
        (r.aliases ?? []).some((a) => a.toLowerCase() === wanted));
    if (!group) { return undefined; }

    for (const spelling of [group.name ?? '', ...(group.aliases ?? [])]) {
        if (spelling && spelling.toLowerCase() !== wanted) {
            const key = findKey(spelling);
            if (key !== undefined) { return values[key]; }
        }
    }
    return undefined;
}
