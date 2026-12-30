package com.zorvynt;

/** Sample class packaged into the ZORVYNT GitHub-built JAR. */
public class HelloFabric {
  public static final String MOD_ID = "hellofabric";

  public static void main(String[] args) {
    System.out.println("Hello from ZORVYNT-built JAR (" + MOD_ID + ")");
  }

  public static String greet(String name) {
    return "Hello, " + name + "!";
  }
}
