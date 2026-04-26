package roster

import (
	"reflect"
	"testing"
)

func TestMergeAvailability(t *testing.T) {
	tests := []struct {
		name  string
		input []Slot
		want  []Slot
	}{
		{
			name: "merges overlapping intervals",
			input: []Slot{
				{Start: 9, End: 11},
				{Start: 10, End: 12},
			},
			want: []Slot{
				{Start: 9, End: 12},
			},
		},
		{
			name: "merges touching intervals",
			input: []Slot{
				{Start: 9, End: 11},
				{Start: 11, End: 13},
			},
			want: []Slot{
				{Start: 9, End: 13},
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := MergeAvailability(tt.input)
			if len(got) != len(tt.want) {
				t.Fatalf("got %v slots, want %v", len(got), len(tt.want))
			}
			for i := range got {
				if got[i] != tt.want[i] {
					t.Fatalf("got %+v, want %+v", got, tt.want)
				}
			}
		})
	}
}

func TestMergeAvailabilityDoesNotMutateInput(t *testing.T) {
	input := []Slot{
		{Start: 10, End: 12},
		{Start: 9, End: 11},
	}
	original := append([]Slot(nil), input...)

	_ = MergeAvailability(input)

	if !reflect.DeepEqual(input, original) {
		t.Fatalf("input slice was mutated: got %+v, want %+v", input, original)
	}
}
