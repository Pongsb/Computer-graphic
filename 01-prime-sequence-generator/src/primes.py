"""Prime sequence generation exercise.

Find the first 50 prime numbers strictly greater than 50,
store them in a list, and print them with simulated 50 px
vertical spacing.
"""

from math import isqrt

TARGET_COUNT = 50
START_VALUE = 51
PIXELS_PER_TEXT_LINE = 20
REQUIRED_SPACING_PX = 50
# 50 / 20 = 2.5 lines. We round up to 3 blank lines to simulate the spacing.
BLANK_LINES_BETWEEN_VALUES = 3


def is_prime(number: int) -> bool:
    """Return True if *number* is prime, otherwise False."""
    if number < 2:
        return False
    if number == 2:
        return True
    if number % 2 == 0:
        return False

    limit = isqrt(number)
    for divisor in range(3, limit + 1, 2):
        if number % divisor == 0:
            return False
    return True


def first_primes_greater_than(start: int, count: int) -> list[int]:
    """Return the first *count* prime numbers strictly greater than *start*."""
    primes: list[int] = []
    candidate = start + 1 if start % 2 == 0 else start

    while len(primes) < count:
        if is_prime(candidate):
            primes.append(candidate)
        candidate += 1

    return primes


def print_with_vertical_spacing(values: list[int], blank_lines: int) -> None:
    """Print one value per line with extra blank lines between values."""
    for index, value in enumerate(values):
        print(value)
        if index != len(values) - 1:
            print("\n" * blank_lines, end="")


def main() -> None:
    primes = first_primes_greater_than(START_VALUE - 1, TARGET_COUNT)
    print_with_vertical_spacing(primes, BLANK_LINES_BETWEEN_VALUES)


if __name__ == "__main__":
    main()
