/* Lab 3.2 — VULNERABLE: strcpy into a fixed-size buffer.
   Build: cc -O0 -fno-stack-protector -o vulnerable vulnerable.c
   Run:   ./vulnerable alex     then   ./vulnerable AAAAAAAAAAAAAAAAAAAA  */
#include <stdio.h>
#include <string.h>

struct account {
    char name[16];
    int is_admin;          /* sits right after name in memory */
};

int main(int argc, char **argv) {
    struct account a;
    a.is_admin = 0;
    if (argc < 2) { fprintf(stderr, "usage: %s NAME\n", argv[0]); return 2; }
    strcpy(a.name, argv[1]);                 /* BUG: no length check */
    printf("hello %.16s, is_admin=%d\n", a.name, a.is_admin);
    if (a.is_admin) puts("ADMIN ACCESS GRANTED");
    return 0;
}
