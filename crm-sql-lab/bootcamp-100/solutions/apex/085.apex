Integer count = 0;
for (Integer minutes : new List<Integer>{20,120,60}) {
    if (minutes > 90) {
        count++;
    }
}
System.debug(count);
