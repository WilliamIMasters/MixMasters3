pub const PAGE_SIZE: i64 = 20;

/// Converts a 1-indexed page number into `(limit, offset)`, clamped to at
/// least page 1.
pub fn limit_offset(page: i64) -> (i64, i64) {
    let page = page.max(1);
    (PAGE_SIZE, (page - 1) * PAGE_SIZE)
}
