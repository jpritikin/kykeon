---
title: A Modular Religion
---

If you squint, the church has a plugin architecture.[^mashup]

Firmness is an interface: Self-leadership under provocation. Something has to stir up your material, and the circle has to be able to watch your reaction. Anything that satisfies this interface can plug in.

```python
class Firmness(Protocol):
    def provoke(self, person: Person) -> None: ...
    def witness(self, circle: Circle, person: Person) -> Response: ...

class Church:
    def __init__(self, backend: Firmness):
        self.backend = backend

    def test(self, aspirant: Person, circle: Circle) -> Response:
        self.backend.provoke(aspirant)
        return self.backend.witness(circle, aspirant)

church = Church(backend=SantoDaime())
```

## The Reference Implementation

Santo Daime happens to do this. Attendees notice other things, such as visions, healing, and a feeling of connection with nature. Many have not recognized the psychological significance of firmness. Others recognize it but do not foreground it, since firmness may not appeal to many newcomers. Even so, a Daime work provokes with ayahuasca, and its word for firmness is *firmeza*. Decades of battle-testing is hard to beat, so we treat it as the reference implementation. For American readers there is a legal reason too, laid out in the [RFRA case](/sacrament/#precedent).

## Other Backends

Nothing about firmness belongs to the Daime. Another tradition could implement the interface. The test is simple: Does it reliably provoke, and can the circle witness the response?

## What Stays the Same

Kykeon is the wrapper around the plugin, preparing you beforehand and bonding the circle that watches. Kykeon, the circle, and the healing that prepares us stay the same whichever backend you plug in. That's ours.

Alcoholics Anonymous sets a similar precedent. The twelve steps and the fellowship are fixed, while the higher power is "God as we understood Him."[^aa] Different slot, same design pattern. 🤓

Back to the [manifesto](/manifesto/#an-uncheatable-test-of-character).

[^mashup]: Yes, we are annotating a Bronze Age barley drink with Python type hints. Demeter, who survived the fall of Mycenae, will survive this too.
[^aa]: AA has run this architecture since 1939 with no interface definition and no type checker, and the higher power is typed as `Any`. The spec is a book. The CI pipeline is a coffee urn. The only unit test is whether you called your sponsor. Exception handling is the Serenity Prayer, and it has somehow never needed a patch. 🤦👎🏿
