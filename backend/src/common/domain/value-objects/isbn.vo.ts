export class Isbn {

    private constructor(public value: string) {
    }



    public static generate() {
        const id: string = Date.now().toString().repeat(2).slice(0, 17)


        const parts: string[] = []
        for (let i = 0; i < id.length; i += 3) {
            parts.push(id.slice(i, i + 3))
        }
        const newId = parts.join('-')

        return new Isbn(newId)

    }

    toString(): string {return this.value;
    }


    public equals(other: Isbn): boolean {
        return this.value === other.value;
    }

    public static

    fromString(value: string
    ) {
        return new Isbn(value)
    }


}
