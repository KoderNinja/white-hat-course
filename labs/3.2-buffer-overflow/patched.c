/* Lab 3.2 — PATCHED: bounded copy, reject oversize input.
   Build: cc -O2 -Wall -Wextra -fstack-protector-strong -D_FORTIFY_SOURCE=2 -o patched patched.c */
#include <stdio.h>
#include <string.h>

struct account {
    char name[16];
    int is_admin;
};

int main(int argc, char **argv) {
    struct account a;
    a.is_admin = 0;
    if (argc < 2) { fprintf(stderr, "usage: %s NAME\n", argv[0]); return 2; }
    if (strlen(argv[1]) >= sizeof a.name) {           /* FIX 1: check before copying */
        fprintf(stderr, "name too long (max %zu)\n", sizeof a.name - 1);
        return 1;
    }
    snprintf(a.name, sizeof a.name, "%s", argv[1]);   /* FIX 2: bounded copy, always terminated */
    printf("hello %s, is_admin=%d\n", a.name, a.is_admin);
    if (a.is_admin) puts("ADMIN ACCESS GRANTED");
    return 0;
}
