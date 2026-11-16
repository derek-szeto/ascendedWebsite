// Vector contours traced from ascend-ed-logo-simplified.png. The open book,
// split leaf veins, branching stem, and floating gold bud retain the brand mark.
export const LOGO_VIEWBOX = '0 0 1254 1254';
export const LOGO_ARTWORK_VIEWBOX = '130 240 1000 810';
export const LOGO_CENTER = [627, 642];
export const LOGO_SCALE = 4.6 / 954;

export const LOGO_PATHS = [
  {
    id: 'book-base',
    group: 'book',
    color: '#d4a62f',
    origin: [627, 995],
    delay: 0,
    depth: .16,
    d: 'M172 924C342 891 484 929 591 982C616 1005 642 1006 665 984C799 930 954 893 1084 924L1104 962C938 927 778 948 674 993C645 1027 608 1026 586 994C448 948 300 927 150 962Z',
  },
  {
    id: 'book-left-middle',
    group: 'book',
    color: '#d4a62f',
    origin: [526, 934],
    delay: .08,
    depth: .13,
    d: 'M209 861C330 847 451 877 526 934C406 889 296 884 184 907Z',
  },
  {
    id: 'book-right-middle',
    group: 'book',
    color: '#d4a62f',
    origin: [729, 934],
    delay: .08,
    depth: .13,
    d: 'M1046 861C929 847 806 876 729 934C854 888 966 883 1071 907Z',
  },
  {
    id: 'book-left-upper',
    group: 'book',
    color: '#d4a62f',
    origin: [615, 977],
    delay: .17,
    depth: .12,
    d: 'M232 817C386 812 537 864 615 977C503 883 355 837 219 843Z',
  },
  {
    id: 'book-right-upper',
    group: 'book',
    color: '#d4a62f',
    origin: [640, 977],
    delay: .17,
    depth: .12,
    d: 'M1022 817C865 813 715 873 640 977C757 884 894 838 1035 843Z',
  },
  {
    id: 'branching-leaves',
    group: 'growth',
    color: '#24764f',
    origin: [627, 888],
    delay: .32,
    depth: .19,
    d: 'M590 888C621 835 619 764 599 694C592 678 587 658 575 636C547 580 493 527 430 492C490 540 560 619 584 700C550 671 502 667 445 638C343 596 302 511 268 365C444 352 588 476 599 647C603 682 620 713 628 747C650 661 717 553 836 441C749 494 696 571 655 634C653 482 789 309 990 312C962 433 936 531 866 587C810 631 744 632 696 663C665 691 644 741 643 796C642 836 647 867 665 888Z',
  },
  {
    id: 'gold-bud',
    group: 'seed',
    color: '#e4b94a',
    origin: [627, 478],
    delay: .82,
    depth: .16,
    d: 'M627 266C594 316 577 352 578 396C579 435 598 464 627 478C657 461 676 436 677 397C678 355 660 312 627 266Z',
  },
];
