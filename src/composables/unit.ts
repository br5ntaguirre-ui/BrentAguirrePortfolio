// How much bigger than written the sizes in main.css are right now: 1 up to a 1920 wide window, more beyond it. See html{font-size} there.
export const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
