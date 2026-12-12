# CRISPRscope

**See and measure your CRISPR edits, right in your browser.**

https://tirthadasbanerjee.com/crisprscope/

CRISPRscope finds the insertions and deletions (indels) that CRISPR leaves at a cut site and tells you how common each one is. It works with:

- **Sanger traces** (.ab1): edited PCR products with a mix of alleles, or clean traces from single clones
- **Amplicon sequencing** (.fastq or .fastq.gz): Illumina read pairs, or single reads from Nanopore or PacBio

Everything runs on your own computer. Your files are never uploaded anywhere.

## What you get

**Sanger traces**
- The cut site found automatically in each trace, including traces read from the reverse strand
- The estimated mix of alleles after the cut (for example 60% wild type, 25% with a 4 bp deletion, 15% with a 1 bp insertion), using the same idea as TIDE and ICE
- The exact edited sequence read directly from clean traces, such as clones
- A chromatogram viewer around the cut site and a plot of signal that does not match wild type
- An optional wild-type control trace to improve accuracy

**Amplicon sequencing**
- Quality trimming, adapter trimming and joining of overlapping read pairs
- Editing efficiency, frameshift and in-frame percentages
- Indel size distribution, a plot of where along the amplicon the changes are, and a table of the most common alleles with their sequences
- Several amplicons in one run (paste each reference as its own FASTA record)
- A list of reads that matched none of your references, so you can spot other amplicons in the same run

**Both modes**
- Guide sequence optional: without one, CRISPRscope finds the cut site from your data and lists the SpCas9 guides that would cut there
- Downloads as CSV tables and SVG figures, and printing to PDF
- Light and dark themes

## Fast on your own hardware

Lining reads up against the reference is the slow step. CRISPRscope runs it on your graphics card through WebGPU when your browser supports it (recent Chrome and Edge, and other browsers as they add WebGPU). Otherwise it uses all of your processor cores. Both give identical results, and the graphics card result is checked against the processor on a sample of reads before it is used.

## How to use

Open the web page, or download this repository and double-click `index.html`. It works offline too, with no installation. A full illustrated manual is in [docs/CRISPRscope_Manual.pdf](docs/CRISPRscope_Manual.pdf).

1. Paste the wild-type reference sequence of your amplicon.
2. Optionally paste your guide (20 nt, without the PAM).
3. Drop your .ab1 files, or your FASTQ files, and press **Analyze**.

Press **Load demo** to try it on real data from a butterfly (*Bicyclus anynana*) *spalt* CRISPR experiment: Sanger traces from an injected animal and four clones, and a subset of Illumina amplicon reads.

## Terms used

| Term | Meaning |
| --- | --- |
| Editing efficiency | Share of reads (or of Sanger signal) with an insertion or deletion at the cut site |
| Frameshift | Edits whose length is not a multiple of 3; inside coding sequence these usually break the protein |
| In-frame | Edits that add or remove a multiple of 3 bases |
| Fit (R²) | Sanger only: how well the estimated allele mix explains the trace (1 is perfect) |
| Noise | Sanger only: off-target signal before the cut site; edits below this level cannot be told apart from noise |

In mosaic animals, cells carry different edits, so all numbers describe the share of DNA copies (alleles), not the number of cells.

## Notes and limits

- Indels larger than the "largest indel" setting (default 100 bp for sequencing reads, 30 bp for Sanger) are not detected.
- Very large FASTQ files are limited by your computer's memory; a few million amplicon reads work well.
- Nanopore reads have more errors in runs of the same base, so check very small indels from Nanopore data with care.

## How it works (for the curious)

- Reads are aligned with a banded affine-gap alignment (Gotoh), with a small bonus for gaps at the cut site so that ambiguous indels are placed there, as in CRISPResso2.
- Identical reads are counted once and aligned once. Reads that match the reference without gaps skip full alignment.
- Sanger mixtures are solved with non-negative least squares over all shifted copies of the reference (or of the control trace).
- Gzipped files are read with [fflate](https://github.com/101arrowz/fflate) (MIT license).
