Yielding to empirical standards is not characteristic of my practices, but I would go down that trench for the sole sake of improving myself.

At least that's what I told myself just before getting hit with a blunt review of my own work, formally and technically. It is for thus reason I write here, to discuss and shape a way of dealing with this setback.
### To give some context:
- I like researching complex systems, so i picked up building a framework for scalable N-body simulations as a small over-the-summer side project.
- Curiosity tends to ending up in very deep ditches, and i got absorbed in the methodologies and the mathematics behind the phenomenon/problem and understanding how those work.
- Built an accurate exact-sum solver model for simulation (innocent as i was) and was pretty happy with the energy distribution over the system and minimal drift/loss.
- -queue "Why is it slow for more bodies?"
- Maybe we go for softened gravity and collisionless systems? (BIG MISTAKE)
- learn about integrators, try and implement velocity verlet, RK45, and compare accuracy against cost per compute unit just for fun.
- -queue entry of Barnes-Hut "oct-tree" algorithm.
- Learn more about trees, optimisation algorithms and build my own BH approximator keeping the previous adaptive leapfrog integrator.
- "This is insane, i can run up to 100k bodies easy." (incoming brick wall btw.)
- Cannot push it further (did not do proper research apparently) and am stuck on 100k bodies in fixed presets.
- Show my faculty the project just because, she suggests pursuing further as research work.
- Start pouring attendance hours behind work, find out about Particle-mesh approximation, Fast multipole methods.
- "I like my octree tho :c , it's okay we'll figure out a way to retain the architecture while constantly changing how we fundamentally deal with the interactions themselves." (cooked? cooked.)
- -queue More weeks of brute-forcing integrators and ignoring energy drift in 500k body systems, refactoring the energy back in by utilising a "sink" to store and add that in the next step, total number of required steps is always (n+1) and not (n).
- Draft a paper for the remaining time left (before finals) for submission to journals (unnecessary confidence btw).
- send the finished draft over to a reputed journal in the field for tally.

Attached picture of how the oct-tree decides the interactions between particles should be: (so pretty)
![[barnes-hut-octree.png]]

Alright, now since that's wrapped, Let's talk about some of the comments and try **addressing them** one by one:

1. "The so-called introduction does not introduce the subject nor motivate the research"
   "Another serious problem is that the jargon/language used is presumably close to engineering and contains many terms that are alien to those interested in N-body methodology"
   "I find these hard/impossible to follow, as they use lots of alien (to the N-body literature) jargon and undefined terms."
   
   Time to go read a dictionary??? Seriously, I need to improve my technical articulation skills and vocabulary. Many such terms were left undefined, not addressed or defined properly throughout the entire paper. `'frozen bracket', 'uniform force criterion', 'matched physical-energy refinement', 'Morton-ordered', 'owner', 'lineage', 'application adapter', 'field identity', 'geometry event', 'publication', 'cancellation', 'stale state', 'controller state', 'guard region', 'ownership contract', 'adaptive trials` are some examples to deal with. I found this [document](https://communicate.gse.harvard.edu/sites/g/files/omnuum10511/files/commlab/files/_structure_of_a_paper.pdf) by Harvard Graduate School of Education, deals really well without overwhelming you with information.
   
2. "Softened gravity makes sense only for Nbody models of collisionless systems, when the ensemble of simulations particles represents the distributions function (phase-space density) of the system being modeled in a Monte-Carlo sense, while individual particles have no physical interpretation"
   
   This brought about the moment of realization "I'm cooked". The original assumption I started with in order to reduce complications and deal with the tree "leaves" or cells easier has been one of the underlying problems with my problem statement. I have been unknowingly dealing with an infinitely growing energy leak pattern in my system while seemingly trying to combat the adverse effects and avoid the "exploding-galaxies bug" by the introduction of the energy sink.
   
3. "The original opening criterion of BH is flawed and allowed non-convergent multipole expansion."
   "The discussion of TreePM misses one major motivation for using a grid on large scales: that it naturally implements periodic boundary conditions, which are standard in cosmological simulations."
   "It is common knowledge in the N-body community that positions and positional difference should be computed in 64-bit precision, but forces can be computed and accumulated in 32 bits."
   
   Acknowledging the methodological flaws has been the agenda of this writeup itself, and the amount of more research to be done on the topic has been painfully obvious when I first went ahead with cross-checking my draft itself. This was back in October, since then I have played around and experimented with Tree particle mesh simulations, Fast multipole methods in particle meshes and adaptive mesh refinement. I will soon make another post on this writing about these new methods and my own two cents on it.
   
4. "It is not stated what is reported in Table 5. I presume some sort of energy error?"
   
   ~~Great catch!~~ If you mean this table below:
   ![[Pasted image 20261218004454.png]]
   
   Well i have explicitly mentioned this in the Implications and Limitations section that this is not the energy loss timestep error. Ad. ref.: "The measured TreePM cost suggests a work-reduction problem before a language-rewrite problem. Tens of billions of active short-range pairs remain even with relaxed acceptance. A new accepted-interaction representation, higher moments, or a different near-field design may help, but this paper does not measure that benefit."

I will address and point out some of the brilliant points the reviewer has made and leave them here as markups for review when i next work on the agenda. Some of them which include:

1. ![[Pasted image 20261218005050.png]]
   
2. ![[Pasted image 20261218005214.png]]
   
3. ![[Pasted image 20261218005341.png]]

### Next steps:
Aside from working on my drafting skills and getting my technical vocabulary up to standard, I will be focusing on hybrid methods of code computation and timestep integration, keeping in mind and subsequently dealing with the adaptive timestep collapse and the energy drift-cum-loss situation.
**COLLISON AND COLLISIONLESS** systems will both be tackled and dealt with from now on. Softened gravity baseline is to be removed completely other than when dealing with purely collisionless systems. *Kustaanheimo–Stiefel (KS) transformations, chain regularization, and Bulirsch–Stoer or Hermite schemes* handle tight binaries and multi-body encounters without softening artifacts, so will look into these one by one.
Hardware acceleration using GPU optimisation techniques (tiling with shared memory kernels) and employing SIMT for increasing parallel workload efficiency remains the very next objective, at least for the near future. Whether it works out or not, i will be redesigning the trees to be cache friendly for faster offloading. I want to cut pointer chasing and improve load balance across the distribution, maybe work with Array backed/Linearized Trees??

Are GPUs the solution to everything in life? 