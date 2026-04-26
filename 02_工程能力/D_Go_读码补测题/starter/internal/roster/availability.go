package roster

import "sort"

type Slot struct {
	Start int
	End   int
}

func MergeAvailability(slots []Slot) []Slot {
	if len(slots) == 0 {
		return nil
	}

	sort.Slice(slots, func(i, j int) bool {
		return slots[i].Start < slots[j].Start
	})

	merged := []Slot{slots[0]}
	for _, slot := range slots[1:] {
		last := &merged[len(merged)-1]
		if slot.Start < last.End {
			if slot.End > last.End {
				last.End = slot.End
			}
			continue
		}

		merged = append(merged, slot)
	}

	return merged
}
